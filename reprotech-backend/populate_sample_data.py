#!/usr/bin/env python3
"""
Populate sample data for development
Adds test customers and animals to the database
"""
import asyncio
import sys
import os
from pathlib import Path
from datetime import datetime, date

# Add the backend directory to the Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

# Set environment variables for SQLite
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./sample_data.db"
os.environ["SECRET_KEY"] = "dev-secret-key-for-testing-only-change-in-production"
os.environ["ENVIRONMENT"] = "development"
os.environ["DEBUG"] = "true"
os.environ["ENABLE_DATABASE"] = "true"

async def populate_sample_data():
    """Add sample customers and animals to the database"""
    try:
        print("🌱 Populating sample data...")
        
        # Import after environment is set
        from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
        from app.models.customer import Customer
        from app.models.animal import Animal
        
        # Database setup
        DATABASE_URL = "sqlite+aiosqlite:///./sample_data.db"
        engine = create_async_engine(DATABASE_URL, echo=False)
        async_session = async_sessionmaker(engine, expire_on_commit=False)
        
        async with async_session() as session:
            # Check if data already exists
            from sqlalchemy import select
            result = await session.execute(select(Customer))
            existing_customers = result.scalars().all()
            
            if existing_customers:
                print("ℹ️ Sample data already exists")
                print(f"📊 Found {len(existing_customers)} customers")
                return True
            
            # Create sample customers
            customers_data = [
                {
                    "customer_code": "FARM001",
                    "name": "Green Valley Farm",
                    "email": "contact@greenvalleyfarm.com",
                    "phone": "+1-555-0123",
                    "address": "123 Rural Route, Green Valley, State 12345",
                    "type": "farm",
                    "status": "active"
                },
                {
                    "customer_code": "LAB002", 
                    "name": "BioTech Research Lab",
                    "email": "info@biotechlab.com",
                    "phone": "+1-555-0456",
                    "address": "456 Science Park, Tech City, State 67890",
                    "type": "laboratory",
                    "status": "active"
                }
            ]
            
            customers = []
            for customer_data in customers_data:
                customer = Customer(**customer_data)
                session.add(customer)
                customers.append(customer)
            
            await session.flush()  # Get customer IDs
            
            # Create sample animals
            animals_data = [
                {
                    "animal_id": "COW001",
                    "name": "Bessie",
                    "species": "cattle",
                    "breed": "Holstein",
                    "gender": "female",
                    "birth_date": date(2020, 3, 15),
                    "customer_id": customers[0].id,
                    "status": "active"
                },
                {
                    "animal_id": "COW002",
                    "name": "Thunder",
                    "species": "cattle", 
                    "breed": "Angus",
                    "gender": "male",
                    "birth_date": date(2019, 8, 22),
                    "customer_id": customers[0].id,
                    "status": "active"
                },
                {
                    "animal_id": "PIG001",
                    "name": "Porky",
                    "species": "swine",
                    "breed": "Yorkshire",
                    "gender": "male", 
                    "birth_date": date(2021, 1, 10),
                    "customer_id": customers[0].id,
                    "status": "active"
                },
                {
                    "animal_id": "LAB001",
                    "name": "Test Subject Alpha",
                    "species": "mouse",
                    "breed": "C57BL/6",
                    "gender": "female",
                    "birth_date": date(2023, 6, 1),
                    "customer_id": customers[1].id,
                    "status": "active"
                }
            ]
            
            for animal_data in animals_data:
                animal = Animal(**animal_data)
                session.add(animal)
            
            await session.commit()
            
        await engine.dispose()
        
        print("✅ Sample data populated!")
        print("📊 Added:")
        print("   • 2 customers (Green Valley Farm, BioTech Research Lab)")
        print("   • 4 animals (2 cattle, 1 swine, 1 mouse)")
        print("🎯 You can now test the API endpoints")
        
    except Exception as e:
        print(f"❌ Error populating data: {e}")
        print("💡 Make sure setup_simple_db.py was run first")
        return False
    
    return True

if __name__ == "__main__":
    success = asyncio.run(populate_sample_data())
    if not success:
        sys.exit(1)
