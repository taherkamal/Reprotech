"""
API v1 router aggregator.
Combines all module routers into a single v1 API router.
"""

from fastapi import APIRouter

from app.api.v1.endpoints import (
    animals,
    customers,
    auth,
    genomics,
    snp_data,
    health,
    dev_endpoints
)


api_v1_router = APIRouter()

# Include all module routers
api_v1_router.include_router(
    health.router,
    tags=["Health"]
)

# Development endpoints (no auth required)
api_v1_router.include_router(
    dev_endpoints.router,
    prefix="/dev",
    tags=["Development"]
)

api_v1_router.include_router(
    auth.router,
    prefix="/auth",
    tags=["Authentication"]
)

api_v1_router.include_router(
    animals.router,
    prefix="/animals",
    tags=["Animals"]
)

api_v1_router.include_router(
    customers.router,
    prefix="/customers",
    tags=["Customers"]
)

api_v1_router.include_router(
    genomics.router,
    prefix="/genomics",
    tags=["Genomics"]
)

api_v1_router.include_router(
    snp_data.router,
    prefix="/snp-data",
    tags=["SNP Data"]
) 
