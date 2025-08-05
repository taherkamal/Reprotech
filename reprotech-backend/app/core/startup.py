"""
Application startup tasks.
"""

import logging
from app.core.database import db_manager, init_db
from app.core.seed_data import seed_basic_data

logger = logging.getLogger(__name__)


async def run_startup_tasks():
    """Run all startup tasks for the application"""
    try:
        logger.info("Initializing database tables...")
        await init_db()
        logger.info("Database tables initialized")
        
        logger.info("Running database seeding...")
        async with db_manager.session() as db:
            await seed_basic_data(db)
        logger.info("Database seeding completed")
        
    except Exception as e:
        logger.error(f"Error during startup: {e}")
        raise 