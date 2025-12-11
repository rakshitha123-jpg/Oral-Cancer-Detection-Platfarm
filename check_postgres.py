import psycopg2
from psycopg2 import sql

def check_postgres():
    try:
        # Try to connect to the default postgres database first
        conn = psycopg2.connect(
            host="localhost",
            database="postgres",  # Connect to default postgres database first
            user="postgres",
            password="895123"
        )
        conn.autocommit = True
        cursor = conn.cursor()
        
        print("✅ Successfully connected to PostgreSQL server")
        
        # Check if the database exists
        cursor.execute("SELECT 1 FROM pg_database WHERE datname = 'oralcancer'")
        db_exists = cursor.fetchone()
        
        if not db_exists:
            print("\n❌ Database 'oralcancer' does not exist")
            create_db = input("Would you like to create it? (y/n): ")
            if create_db.lower() == 'y':
                cursor.execute("CREATE DATABASE oralcancer")
                print("✅ Created database 'oralcancer'")
            else:
                print("Please create the database manually and try again")
                return
        else:
            print("✅ Database 'oralcancer' exists")
        
        # Now connect to the oralcancer database
        conn = psycopg2.connect(
            host="localhost",
            database="oralcancer",
            user="postgres",
            password="895123"
        )
        cursor = conn.cursor()
        
        # Check if tables exist
        cursor.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        """)
        tables = cursor.fetchall()
        
        if not tables:
            print("\n❌ No tables found in the database")
            print("Run the FastAPI application to create the tables")
        else:
            print("\n📊 Database tables:")
            for table in tables:
                print(f"- {table[0]}")
            
            # Check if users table exists and has data
            cursor.execute("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_name = 'users'
                )
            """)
            users_table_exists = cursor.fetchone()[0]
            
            if users_table_exists:
                cursor.execute("SELECT COUNT(*) FROM users")
                user_count = cursor.fetchone()[0]
                print(f"\n👥 Found {user_count} users in the database")
                
                if user_count > 0:
                    cursor.execute("SELECT id, username, email FROM users LIMIT 5")
                    print("\nSample users:")
                    for user in cursor.fetchall():
                        print(f"ID: {user[0]}, Username: {user[1]}, Email: {user[2]}")
        
        cursor.close()
        conn.close()
        
    except psycopg2.Error as e:
        print(f"❌ Error connecting to PostgreSQL: {e}")
        print("\nTroubleshooting steps:")
        print("1. Make sure PostgreSQL is running")
        print("2. Verify the password for user 'postgres' is '1234'")
        print("3. Check if PostgreSQL is listening on port 5432")
        print("4. Try connecting with pgAdmin or psql to verify credentials")

if __name__ == "__main__":
    print("🔍 Checking PostgreSQL database...")
    check_postgres()
