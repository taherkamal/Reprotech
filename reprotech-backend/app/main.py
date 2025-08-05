"""
Main entry point for Reprotech Backend API.
Configures FastAPI app with middleware, routes, and lifecycle events.
"""

from contextlib import asynccontextmanager
import time
from typing import Any, Dict
import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
import structlog

# Import settings first
from app.core.config import settings

# Conditional imports for development mode
if settings.is_development and not settings.ENABLE_DATABASE:
    # Development mode without database
    print("Running in development mode without database dependencies")
    db_manager = None
    init_db = None
    run_startup_tasks = None
    api_v1_router = None
else:
    # Production mode with database
    from app.core.database import db_manager, init_db
    from app.core.simple_startup import run_simple_startup_tasks as run_startup_tasks
    from app.api.v1.router import api_v1_router

# Configure structured logging
structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.processors.UnicodeDecoder(),
        structlog.processors.JSONRenderer() if settings.LOG_FORMAT == "json" else structlog.dev.ConsoleRenderer()
    ],
    context_class=dict,
    logger_factory=structlog.stdlib.LoggerFactory(),
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Handle application lifecycle events.
    Runs on startup and shutdown.
    """
    # Startup
    logger.info("Starting Reprotech Backend API", 
                app_name=settings.APP_NAME,
                version=settings.APP_VERSION,
                environment=settings.ENVIRONMENT)
    
    # Initialize database and seed data only if database is enabled
    if settings.is_development and db_manager is not None:
        logger.info("Running startup tasks...")
        await run_startup_tasks()
    elif settings.is_development:
        logger.info("Running in development mode without database")
    
    # Log successful startup
    logger.info("Application startup complete")
    
    yield
    
    # Shutdown
    logger.info("Shutting down Reprotech Backend API")
    
    # Close database connections if database is enabled
    if db_manager is not None:
        await db_manager.close()
    
    logger.info("Application shutdown complete")


def create_application() -> FastAPI:
    """
    Create and configure the FastAPI application.
    """
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        debug=settings.DEBUG,
        openapi_url=f"{settings.API_V1_PREFIX}/openapi.json" if not settings.is_production else None,
        docs_url=f"{settings.API_V1_PREFIX}/docs" if not settings.is_production else None,
        redoc_url=f"{settings.API_V1_PREFIX}/redoc" if not settings.is_production else None,
        lifespan=lifespan
    )
    
    # Add middlewares
    
    # CORS middleware should be placed before other middlewares that handle requests
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=settings.CORS_ALLOW_CREDENTIALS,
        allow_methods=settings.CORS_ALLOW_METHODS,
        allow_headers=settings.CORS_ALLOW_HEADERS,
    )
    
    # Request timing middleware
    @app.middleware("http")
    async def add_process_time_header(request: Request, call_next):
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time
        response.headers["X-Process-Time"] = str(process_time)
        
        # Log request details
        logger.info(
            "Request processed",
            method=request.method,
            path=request.url.path,
            status_code=response.status_code,
            process_time=process_time
        )
        
        return response

    # GZip middleware for response compression
    app.add_middleware(GZipMiddleware, minimum_size=1000)
    
    # Trusted host middleware for security
    if settings.is_production:
        app.add_middleware(
            TrustedHostMiddleware,
            allowed_hosts=["*.reprotech.com", "reprotech.com"]
        )
    
    # Exception handlers
    @app.exception_handler(ValueError)
    async def value_error_handler(request: Request, exc: ValueError):
        logger.error("Value error occurred", error=str(exc), path=request.url.path)
        return JSONResponse(
            status_code=400,
            content={"detail": str(exc)}
        )
    
    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception):
        logger.error("Unhandled exception occurred", 
                    error=str(exc), 
                    error_type=type(exc).__name__,
                    path=request.url.path)
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error occurred"}
        )
    
    # Include API routes only if available
    if api_v1_router is not None:
        app.include_router(api_v1_router, prefix=settings.API_V1_PREFIX)
    else:
        # Development mode endpoints without database
        @app.get(f"{settings.API_V1_PREFIX}/health")
        async def api_health_check() -> Dict[str, Any]:
            return {
                "status": "healthy",
                "service": "reprotech-backend-dev",
                "version": settings.APP_VERSION,
                "mode": "development-no-db"
            }

        @app.post(f"{settings.API_V1_PREFIX}/auth/login")
        async def login() -> Dict[str, Any]:
            return {
                "access_token": "dev_token_123",
                "token_type": "bearer",
                "user": {
                    "id": 1,
                    "email": "admin@reprotech.com",
                    "full_name": "Admin User",
                    "role": "admin"
                }
            }

        @app.get(f"{settings.API_V1_PREFIX}/auth/me")
        async def get_current_user() -> Dict[str, Any]:
            return {
                "id": 1,
                "email": "admin@reprotech.com",
                "full_name": "Admin User",
                "role": "admin",
                "is_active": True
            }

        # Mock API endpoints for testing
        @app.get(f"{settings.API_V1_PREFIX}/customers")
        async def get_customers() -> Dict[str, Any]:
            return {
                "customers": [
                    {
                        "id": 1,
                        "name": "Test Customer 1",
                        "email": "customer1@test.com",
                        "phone": "+966501234567"
                    },
                    {
                        "id": 2,
                        "name": "Test Customer 2", 
                        "email": "customer2@test.com",
                        "phone": "+966507654321"
                    }
                ],
                "total": 2
            }

        @app.get(f"{settings.API_V1_PREFIX}/animals")
        async def get_animals() -> Dict[str, Any]:
            return {
                "animals": [
                    {
                        "id": 1,
                        "name": "Camel-001",
                        "species": "CAMEL",
                        "breed": "Arabian",
                        "customer_id": 1
                    },
                    {
                        "id": 2,
                        "name": "Camel-002",
                        "species": "CAMEL", 
                        "breed": "Arabian",
                        "customer_id": 1
                    }
                ],
                "total": 2
            }
    
    # Root endpoint
    @app.get("/")
    async def root() -> Dict[str, Any]:
        return {
            "name": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "status": "healthy",
            "environment": settings.ENVIRONMENT,
            "docs": f"{settings.API_V1_PREFIX}/docs",
            "mode": "development-no-db" if api_v1_router is None else "full"
        }
    
    # Health check endpoint
    @app.get("/health")
    async def health_check() -> Dict[str, Any]:
        return {
            "status": "healthy",
            "timestamp": time.time(),
            "service": "reprotech-backend",
            "version": settings.APP_VERSION,
            "mode": "development-no-db" if api_v1_router is None else "full"
        }
    
    return app


# Create the application instance
app = create_application()


if __name__ == "__main__":
    import uvicorn
    
    print("Starting Reprotech Backend API...")
    print(f"Backend will be available at: http://{settings.HOST}:{settings.PORT}")
    print(f"Health check: http://{settings.HOST}:{settings.PORT}/health")
    print(f"API docs: http://{settings.HOST}:{settings.PORT}/docs")
    if api_v1_router is None:
        print("Running in development mode without database")
    print("")
    
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.is_development,
        log_level=settings.LOG_LEVEL.lower(),
        access_log=settings.is_development
    ) 
