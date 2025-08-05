"""
Simple startup tasks without complex seeding.
"""

from app.core.database import db_manager, init_db
from app.core.config import settings


async def run_simple_startup_tasks():
    """Run simple startup tasks"""
    print("Running simple startup tasks...")
    
    if settings.is_development and settings.ENABLE_DATABASE:
        # Initialize database
        print("Initializing database connection...")
        await init_db()
        print("Database initialized successfully")
    else:
        print("Running without database")
        
    print("Startup complete!")
