"""
Development API endpoints without authentication
Quick access to customer and animal data for development
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.core.database import get_db
from app.models.customer import Customer
from app.models.animal import Animal
from app.schemas.customer import Customer as CustomerSchema

router = APIRouter()

@router.get("/customers/", response_model=List[CustomerSchema])
async def get_customers_dev(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """Get all customers - Development endpoint (no auth required)"""
    try:
        from sqlalchemy import select
        
        result = await db.execute(
            select(Customer).offset(skip).limit(limit)
        )
        customers = result.scalars().all()
        
        return customers
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching customers: {str(e)}")

@router.get("/customers/{customer_id}")
async def get_customer_dev(
    customer_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get customer by ID - Development endpoint"""
    try:
        from sqlalchemy import select
        
        result = await db.execute(
            select(Customer).where(Customer.id == customer_id)
        )
        customer = result.scalar_one_or_none()
        
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
            
        return customer
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching customer: {str(e)}")

@router.get("/customers/{customer_id}/animals")
async def get_customer_animals_dev(
    customer_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get animals for a customer - Development endpoint"""
    try:
        from sqlalchemy import select
        
        result = await db.execute(
            select(Animal).where(Animal.customer_id == customer_id)
        )
        animals = result.scalars().all()
        
        return animals
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching animals: {str(e)}")

@router.get("/animals/")
async def get_animals_dev(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """Get all animals - Development endpoint"""
    try:
        from sqlalchemy import select
        
        result = await db.execute(
            select(Animal).offset(skip).limit(limit)
        )
        animals = result.scalars().all()
        
        return animals
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching animals: {str(e)}")

@router.get("/status")
async def dev_status():
    """Development status endpoint"""
    return {
        "status": "🚀 Development server running",
        "environment": "development",
        "auth": "disabled",
        "database": "SQLite",
        "message": "Ready for module development!"
    }
