"""Script to create an admin user."""
import sys
sys.path.append('.')

from backend.database import SessionLocal, engine, Base
from backend import crud, schemas

# Create tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

try:
    # Check if admin already exists
    existing_admin = crud.get_user_by_email(db, "admin@quickbite.com")
    if existing_admin:
        print("Admin user already exists!")
        print("Email: admin@quickbite.com")
        print("You may need to reset the password manually in the database.")
    else:
        # Create admin user
        admin = crud.create_user(
            db, 
            schemas.UserCreate(
                email="admin@quickbite.com",
                password="admin123",
                name="Admin User"
            )
        )
        
        # Set admin flag
        admin.is_admin = True
        db.commit()
        
        print("✓ Admin user created successfully!")
        print("Email: admin@quickbite.com")
        print("Password: admin123")
        print("\n⚠️  Please change the password after first login!")
        
finally:
    db.close()
