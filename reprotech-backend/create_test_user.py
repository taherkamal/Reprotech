#!/usr/bin/env python3
"""
Add a test user to the SQLite database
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

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from app.models.user import User, UserRole
from app.services.auth_service import AuthService
from app.schemas.auth import UserRegister
from app.schemas.base import RoleEnum

async def create_test_user():
    """Create a test user for development"""
    
    # Database setup
    DATABASE_URL = "sqlite+aiosqlite:///./sample_data.db"
    engine = create_async_engine(DATABASE_URL, echo=True)
    async_session = async_sessionmaker(engine, expire_on_commit=False)
    
    async with async_session() as session:
        try:
            print("🔐 Creating test user...")
            
            # Create a test user
            user_data = UserRegister(
                email="admin@reprotech.com",
                first_name="Admin",
                last_name="User",
                password="admin123",
                role=RoleEnum.ADMIN
            )
            
            # Use the auth service to create the user with proper password hashing
            user = await AuthService.create_user(session, user_data)
            
            print(f"✅ Created test user:")
            print(f"   • Email: {user.email}")
            print(f"   • Username: {user.username}")
            print(f"   • Role: {user.role}")
            print(f"   • Password: admin123")
            print(f"\n🎯 You can now login with:")
            print(f"   Email: admin@reprotech.com")
            print(f"   Password: admin123")
            
        except Exception as e:
            print(f"❌ Error creating user: {e}")
            await session.rollback()
            raise
        finally:
            await session.close()
            await engine.dispose()

if __name__ == "__main__":
    asyncio.run(create_test_user())
