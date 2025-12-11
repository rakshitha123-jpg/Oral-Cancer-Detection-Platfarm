import io
import datetime
import logging
import traceback
import os  # added
from fastapi import FastAPI, Depends, HTTPException, status, File, UploadFile, Request
from fastapi.responses import JSONResponse
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session, relationship
from sqlalchemy.exc import IntegrityError
from passlib.context import CryptContext
from jose import JWTError, jwt
from pydantic import BaseModel
from typing import List
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
from torchvision.models import VGG16_Weights, ResNet50_Weights, EfficientNet_B0_Weights, MobileNet_V2_Weights

# --- Configuration ---
SQLALCHEMY_DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://postgres:895123@localhost:5432/oralcancer")
SECRET_KEY = "oralcancer_secret_key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
# --- End Configuration ---

# --- Logging ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("oralcancer_app")

# --- Database Models & Setup ---
engine = None
SessionLocal = None
Base = declarative_base()
DB_AVAILABLE = False

try:
    engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_pre_ping=True)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    # Create tables (development). In production prefer migrations (alembic).
    Base.metadata.create_all(bind=engine)
    DB_AVAILABLE = True
    logger.info("Successfully connected to DB and created tables")
except Exception as e:
    logger.error("Unable to connect to DB at startup: %s", e)
    # Keep DB_AVAILABLE False to return service-unavailable responses where needed
    engine = None
    SessionLocal = None

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String, nullable=True)
    email = Column(String, unique=True, index=True, nullable=True)
    analyses = relationship("Analysis", back_populates="owner")

class Analysis(Base):
    __tablename__ = "analyses"
    id = Column(Integer, primary_key=True, index=True)
    prediction = Column(String)
    confidence = Column(Float)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    image_filename = Column(String)
    user_id = Column(Integer, ForeignKey("users.id"))

    owner = relationship("User", back_populates="analyses")

def get_db():
    if not DB_AVAILABLE or SessionLocal is None:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database not available")
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Pydantic Schemas ---
class UserCreate(BaseModel):
    username: str
    password: str
    full_name: str = None
    email: str = None

class Token(BaseModel):
    access_token: str
    token_type: str

class UserInfo(BaseModel):
    username: str
    full_name: str = None
    email: str = None

class UserUpdate(BaseModel):
    full_name: str = None
    email: str = None

class AnalysisInfo(BaseModel):
    id: int
    prediction: str
    confidence: float
    timestamp: datetime.datetime
    image_filename: str

    class Config:
        orm_mode = True   # <- fixed from_attributes -> orm_mode

# --- Password & JWT Utils ---
# Using only pbkdf2_sha256 to avoid bcrypt's 72-byte limit
pwd_context = CryptContext(
    schemes=["pbkdf2_sha256"],
    deprecated="auto",
    pbkdf2_sha256__default_rounds=30000
)

def get_password_hash(password: str) -> str:
    """Hash a password using the configured hashing algorithm."""
    if not isinstance(password, str):
        password = str(password)
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against a hash."""
    return pwd_context.verify(plain_password, hashed_password)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")

def create_access_token(data: dict, expires_delta: datetime.timedelta = None):
    to_encode = data.copy()
    expire = datetime.datetime.utcnow() + (expires_delta or datetime.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# --- FastAPI App Initialization ---
app = FastAPI()

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",  # add frontend dev ports
    "http://127.0.0.1:5173",
    "http://localhost:8000"
]

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)
@app.get("/test-cors")
async def test_cors():
    return {"message": "CORS is working!"}

@app.get("/health")
async def health():
    return {"status": "ok"}

# --- Global Exception Handler (debug-friendly) ---
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Log the full traceback to the server console (very helpful while debugging)
    logger.error("Unhandled exception while processing request: %s %s", request.method, request.url)
    traceback.print_exception(type(exc), exc, exc.__traceback__)
    # Return readable JSON response for the frontend (temporary for debugging)
    return JSONResponse(status_code=500, content={"detail": str(exc)})

# --- Authentication Helpers ---
def get_user(db: Session, username: str):
    return db.query(User).filter(User.username == username).first()

def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()

def authenticate_user(db: Session, username: str, password: str):
    user = get_user(db, username)
    if not user:
        # If user not found by username, try by email
        user = get_user_by_email(db, username)  # The login form may use username/email
    if not user or not verify_password(password, user.hashed_password):
        return None
    return user

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = get_user(db, username=username)
    if user is None:
        raise credentials_exception
    return user

# --- ML Model Setup (safe load) ---
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

class MergedNet(nn.Module):
    def __init__(self, num_classes):
        super(MergedNet, self).__init__()
        self.vgg16 = models.vgg16(weights=VGG16_Weights.IMAGENET1K_V1).features
        self.resnet = nn.Sequential(*list(models.resnet50(weights=ResNet50_Weights.IMAGENET1K_V1).children())[:-2])
        self.efficientnet = models.efficientnet_b0(weights=EfficientNet_B0_Weights.IMAGENET1K_V1).features
        self.mobilenet = models.mobilenet_v2(weights=MobileNet_V2_Weights.IMAGENET1K_V1).features
        for model in [self.vgg16, self.resnet, self.efficientnet, self.mobilenet]:
            for param in model.parameters():
                param.requires_grad = False
        self.pool = nn.AdaptiveAvgPool2d((1, 1))
        # channel dims may vary depending on implementation — these values should match the extracted features.
        self.classifier = nn.Sequential(
            nn.Linear(512 + 2048 + 1280 + 1280, 512),
            nn.ReLU(),
            nn.Dropout(0.5),
            nn.Linear(512, num_classes)
        )
    def forward(self, x):
        f1 = self.pool(self.vgg16(x)).view(x.size(0), -1)
        f2 = self.pool(self.resnet(x)).view(x.size(0), -1)
        f3 = self.pool(self.efficientnet(x)).view(x.size(0), -1)
        f4 = self.pool(self.mobilenet(x)).view(x.size(0), -1)
        merged = torch.cat([f1, f2, f3, f4], dim=1)
        return self.classifier(merged)

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])
class_names = ["cancer", "non_cancer"]

model = None
try:
    model = MergedNet(num_classes=2)
    model.load_state_dict(torch.load("merged_model.pth", map_location=device))
    model.eval()
    model.to(device)
    logger.info("Model loaded successfully.")
except FileNotFoundError as e:
    logger.error("Model file not found: %s. /predict will return a 500 until a model is provided.", e)
    model = None
except Exception as e:
    logger.error("Error loading model: %s", e)
    traceback.print_exception(type(e), e, e.__traceback__)
    model = None

# --- API Endpoints ---
@app.post("/register", status_code=201)
async def register(user: UserCreate, db: Session = Depends(get_db)):
    if not DB_AVAILABLE:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database not available")

    # Basic checks
    if not user.username or not user.password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username and password are required")

    # Check password length in bytes
    password_bytes = user.password.encode('utf-8')
    if len(password_bytes) > 72:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password is too long (maximum 72 bytes)"
        )
    
    if len(password_bytes) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 8 characters long"
        )

    # Check if user already exists
    db_user_by_username = get_user(db, user.username)
    if db_user_by_username:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already registered")
    
    if user.email:
        db_user_by_email = db.query(User).filter(User.email == user.email).first()
        if db_user_by_email:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
        
    try:
        hashed_password = get_password_hash(user.password)
        new_user = User(
            username=user.username,
            hashed_password=hashed_password,
            full_name=user.full_name,
            email=user.email
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        return {
            "message": "User registered successfully",
            "user": {
                "username": new_user.username,
                "email": new_user.email,
                "full_name": new_user.full_name
            }
        }
    except IntegrityError as ie:
        db.rollback()
        # common DB integrity error (unique constraint) -> return 400 with friendly message
        logger.warning("IntegrityError while creating user: %s", ie)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username or email already exists")
    except Exception as e:
        db.rollback()
        logger.error("Unexpected error during registration: %s", e)
        traceback.print_exception(type(e), e, e.__traceback__)
        # The global exception handler will respond with JSON detail as well
        raise

@app.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect username or password", headers={"WWW-Authenticate": "Bearer"})
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/predict")
async def predict(file: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if model is None:
        # Clear error when model not loaded
        raise HTTPException(status_code=500, detail="Model not available on server. Please load 'merged_model.pth' and restart the server.")
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    input_tensor = transform(image).unsqueeze(0).to(device)
    with torch.no_grad():
        outputs = model(input_tensor)
        probabilities = torch.nn.functional.softmax(outputs, dim=1)
        confidence, preds = torch.max(probabilities, 1)
        pred_class = class_names[preds.item()]
        confidence_score = confidence.item()

    new_analysis = Analysis(
        user_id=current_user.id,
        prediction=pred_class,
        confidence=confidence_score,
        image_filename=file.filename
    )
    db.add(new_analysis)
    db.commit()

    return {"prediction": pred_class, "confidence": confidence_score}

@app.get("/me", response_model=UserInfo)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@app.get("/me/analyses", response_model=List[AnalysisInfo])
def get_user_analyses(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Analysis).filter(Analysis.user_id == current_user.id).order_by(Analysis.timestamp.desc()).all()

@app.post("/me/update", response_model=UserInfo)
def update_me(update_data: UserUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if update_data.email and update_data.email != current_user.email:
        email_user = db.query(User).filter(User.email == update_data.email).first()
        if email_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        current_user.email = update_data.email

    if update_data.full_name is not None:
        current_user.full_name = update_data.full_name
        
    db.commit()
    db.refresh(current_user)
    return current_user
