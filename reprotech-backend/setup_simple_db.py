#!/usr/bin/env python3
"""
Simple database setup for development
Creates SQLite database with basic schema
"""
import asyncio
import sys
import os
from pathlib import Path

# Add the backend directory to the Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

# Set environment variables for SQLite
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./sample_data.db"
os.environ["SECRET_KEY"] = "dev-secret-key-for-testing-only-change-in-production"
os.environ["ENVIRONMENT"] = "development"
os.environ["DEBUG"] = "true"
os.environ["ENABLE_DATABASE"] = "true"

async def setup_database():
    """Set up the database with basic schema"""
    try:
        print("🗄️ Setting up SQLite database...")
        
        # Import after environment is set
        from sqlalchemy.ext.asyncio import create_async_engine
        from app.models import customer, animal  # Import models to create tables
        from app.core.database import Base
        
        # Database setup
        DATABASE_URL = "sqlite+aiosqlite:///./sample_data.db"
        engine = create_async_engine(DATABASE_URL, echo=True)
        
        # Create all tables
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)
            await conn.run_sync(Base.metadata.create_all)
        
        await engine.dispose()
        
        print("✅ Database setup complete!")
        print("📍 Database file: sample_data.db")
        print("🔧 You can now run populate_sample_data.py to add test data")
        
    except Exception as e:
        print(f"❌ Error setting up database: {e}")
        print("💡 Make sure you're in the reprotech-backend directory")
        print("💡 And that all dependencies are installed: pip install -r requirements.txt")
        return False
    
    return True

if __name__ == "__main__":
    success = asyncio.run(setup_database())
    if not success:
        sys.exit(1)
