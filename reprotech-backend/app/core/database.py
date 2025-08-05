"""
Database configuration module for Reprotech Backend API.
Handles async database connections, sessions, and base model setup.
"""

from typing import AsyncGenerator, Optional
from contextlib import asynccontextmanager

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    AsyncEngine,
    async_sessionmaker,
    create_async_engine
)
from sqlalchemy.orm import declarative_base, DeclarativeMeta
from sqlalchemy.pool import NullPool, AsyncAdaptedQueuePool
from sqlalchemy import MetaData

from app.core.config import settings


# Naming convention for constraints
POSTGRES_NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s"
}

# Create metadata with naming convention
metadata = MetaData(naming_convention=POSTGRES_NAMING_CONVENTION)

# Create declarative base
Base: DeclarativeMeta = declarative_base(metadata=metadata)


class DatabaseManager:
    """Manages database connections and sessions."""
    
    def __init__(self):
        self._engine: Optional[AsyncEngine] = None
        self._sessionmaker: Optional[async_sessionmaker[AsyncSession]] = None
    
    async def create_engine(self) -> AsyncEngine:
        """Create and configure the async database engine."""
        if self._engine is None:
            # Choose pool class based on environment and database type
            is_sqlite = settings.DATABASE_URL.startswith("sqlite:")
            is_aiosqlite = "aiosqlite" in settings.DATABASE_URL
            pool_class = NullPool if settings.is_testing or is_sqlite or is_aiosqlite else AsyncAdaptedQueuePool
            
            # Configure engine based on database type
            if is_sqlite or is_aiosqlite:
                # SQLite configuration
                self._engine = create_async_engine(
                    settings.DATABASE_URL,
                    echo=settings.DATABASE_ECHO,
                    poolclass=pool_class,
                    connect_args={"check_same_thread": False}
                )
            else:
                # PostgreSQL configuration
                self._engine = create_async_engine(
                    settings.DATABASE_URL,
                    echo=settings.DATABASE_ECHO,
                    pool_size=settings.DATABASE_POOL_SIZE,
                    max_overflow=settings.DATABASE_MAX_OVERFLOW,
                    pool_timeout=settings.DATABASE_POOL_TIMEOUT,
                    poolclass=pool_class,
                    # Performance optimizations
                    connect_args={
                        "server_settings": {
                            "application_name": settings.APP_NAME,
                            "jit": "off"  # Disable JIT for better query plan stability
                        },
                        "command_timeout": 60,
                        "prepared_statement_cache_size": 0,  # Disable for better connection pooling
                        "prepared_statement_name_func": lambda: "",
                    }
                )
        return self._engine
    
    async def create_sessionmaker(self) -> async_sessionmaker[AsyncSession]:
        """Create and configure the async session maker."""
        if self._sessionmaker is None:
            engine = await self.create_engine()
            self._sessionmaker = async_sessionmaker(
                engine,
                class_=AsyncSession,
                expire_on_commit=False,
                autocommit=False,
                autoflush=False
            )
        return self._sessionmaker
    
    async def close(self):
        """Close database connections."""
        if self._engine:
            await self._engine.dispose()
            self._engine = None
            self._sessionmaker = None
    
    @asynccontextmanager
    async def session(self) -> AsyncGenerator[AsyncSession, None]:
        """
        Provide a transactional scope around a series of operations.
        
        Usage:
            async with db_manager.session() as session:
                # Do database operations
                await session.commit()
        """
        async_session = await self.create_sessionmaker()
        async with async_session() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise
            finally:
                await session.close()


# Create global database manager instance
db_manager = DatabaseManager()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Dependency to get database session.
    
    Usage in FastAPI:
        @app.get("/items")
        async def get_items(db: AsyncSession = Depends(get_db)):
            # Use db session
    """
    async_session = await db_manager.create_sessionmaker()
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    """Initialize database tables."""
    engine = await db_manager.create_engine()
    async with engine.begin() as conn:
        # Create all tables
        await conn.run_sync(Base.metadata.create_all)


async def drop_db():
    """Drop all database tables. Use with caution!"""
    engine = await db_manager.create_engine()
    async with engine.begin() as conn:
        # Drop all tables
        await conn.run_sync(Base.metadata.drop_all) 