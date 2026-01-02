"""Script to seed the database with sample data."""
import sys
sys.path.append('.')

from backend.database import SessionLocal, engine, Base
from backend import crud, schemas, models

# Create tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

try:
    # Create admin user
    admin = crud.get_user_by_email(db, "admin@quickbite.com")
    if not admin:
        admin = crud.create_user(
            db,
            schemas.UserCreate(
                email="admin@quickbite.com",
                password="admin123",
                name="Admin User"
            )
        )
        admin.is_admin = True
        db.commit()
        print("✓ Created admin user")
    
    # Sample restaurants
    restaurants_data = [
        {
            "name": "HOMIGA",
            "description": "Korean BBQ & Soju • Forum Rex Walk, Brigade Rd",
            "location": "Ashok Nagar, Bengaluru",
            "image_url": "homiga.png",
            "rating": 4.6
        },
        {
            "name": "Spice Terrace – JW Marriott",
            "description": "North Indian • Poolside Dining",
            "location": "Lavelle Road, Bengaluru",
            "image_url": "SpiceTerrace.jpeg",
            "rating": 4.4
        },
        {
            "name": "Shiro – UB City",
            "description": "Pan-Asian • UB City, Vittal Mallya Rd",
            "location": "UB City, Bengaluru",
            "image_url": "Shiro .png",
            "rating": 4.3
        },
        {
            "name": "Farmlore",
            "description": "Farm-to-table with creative tasting menus",
            "location": "Bengaluru",
            "image_url": "Farmlore.png",
            "rating": 4.7
        },
    ]
    
    for rest_data in restaurants_data:
        existing = db.query(models.Restaurant).filter(
            models.Restaurant.name == rest_data["name"]
        ).first()
        
        if not existing:
            restaurant = models.Restaurant(**rest_data)
            db.add(restaurant)
            db.commit()
            db.refresh(restaurant)
            print(f"✓ Created restaurant: {rest_data['name']}")
            
            # Add sample menu items
            if rest_data["name"] == "HOMIGA":
                menu_items = [
                    {"name": "Spicy Salmon Roll", "description": "Fresh salmon with spicy mayo", "price": 329, "image_url": "sushi.jpeg"},
                    {"name": "Korean BBQ Platter", "description": "Mix of grilled meats", "price": 899, "image_url": "Korean food.jpeg"},
                    {"name": "Kimchi Fried Rice", "description": "Traditional Korean flavor", "price": 249, "image_url": "Korean food.jpeg", "is_vegetarian": True},
                ]
            elif rest_data["name"] == "Spice Terrace – JW Marriott":
                menu_items = [
                    {"name": "Butter Chicken", "description": "Classic North Indian curry", "price": 499},
                    {"name": "Paneer Tikka", "description": "Grilled cottage cheese", "price": 349, "is_vegetarian": True},
                    {"name": "Dal Makhani", "description": "Creamy black lentils", "price": 299, "is_vegetarian": True},
                ]
            elif rest_data["name"] == "Shiro – UB City":
                menu_items = [
                    {"name": "Dim Sum Platter", "description": "Assorted steamed dumplings", "price": 599},
                    {"name": "Pad Thai", "description": "Thai stir-fried noodles", "price": 399},
                    {"name": "Tom Yum Soup", "description": "Spicy Thai soup", "price": 249},
                ]
            else:
                menu_items = [
                    {"name": "Chef's Special Salad", "description": "Fresh farm greens", "price": 299, "is_vegetarian": True},
                    {"name": "Grilled Chicken", "description": "Organic farm chicken", "price": 549},
                ]
            
            for item_data in menu_items:
                item = models.MenuItem(**item_data, restaurant_id=restaurant.id)
                db.add(item)
            
            db.commit()
            print(f"  → Added {len(menu_items)} menu items")
    
    print("\n✓ Database seeded successfully!")
    print("\nYou can now:")
    print("1. Start the backend: uvicorn backend.main:app --reload")
    print("2. Open mini-frontend/index.html in your browser")
    print("3. Login to admin panel with admin@quickbite.com / admin123")
    
except Exception as e:
    print(f"Error: {e}")
    db.rollback()
finally:
    db.close()
