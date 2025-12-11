from sqlalchemy import create_engine, inspect
import os
import sys

def check_database():
    DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/oralcancer")
    try:
        engine = create_engine(DATABASE_URL, pool_pre_ping=True)
        with engine.connect() as connection:
            print("✅ Successfully connected to the database")
            inspector = inspect(engine)
            tables = inspector.get_table_names()
            print("\n📊 Database tables:")
            if tables:
                for table in tables:
                    print(f"- {table}")
            else:
                print("- (no tables found)")
            if "users" in tables:
                print("\n👥 Sample users:")
                result = connection.execute("SELECT id, username, email FROM users LIMIT 5")
                for row in result:
                    print(f"ID: {row[0]}, Username: {row[1]}, Email: {row[2]}")
        engine.dispose()
        return 0
    except Exception as e:
        print(f"❌ Error connecting to the database: {e}")
        print("\nTroubleshooting steps:")
        print("1. Ensure PostgreSQL is installed and running.")
        print("2. Verify the database 'oralcancer' exists and credentials are correct.")
        print("3. Check PostgreSQL port (default 5432) and connection firewall.")
        print("4. If using Docker, ensure container is running and ports are mapped.")
        return 1

if __name__ == "__main__":
    sys.exit(check_database())
