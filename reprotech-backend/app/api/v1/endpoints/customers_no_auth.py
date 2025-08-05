"""
Customer endpoints for the Reprotech API - AUTH REMOVED FOR DEVELOPMENT

This module provides REST API endpoints for customer management including
CRUD operations, search, filtering, statistics, and contact management.
All authentication has been removed for development purposes.
"""

import logging
from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
# AUTH REMOVED FOR DEVELOPMENT - all endpoints are now public
from app.services.customer_service import CustomerService
from app.schemas.customer import (
    Customer, CustomerCreate, CustomerUpdate, CustomerSummary,
    CustomerFilter, CustomerSearchResult, CustomerStats,
    CustomerContact, CustomerContactCreate, CustomerContactUpdate
)

logger = logging.getLogger(__name__)

router = APIRouter()

# TEST ENDPOINT - No auth required
@router.get("/test", response_model=List[dict])
async def test_customers_no_auth(
    db: AsyncSession = Depends(get_db)
):
    """Test endpoint to verify customer data without authentication."""
    try:
        from sqlalchemy import select
        from app.models.customer import Customer
        
        result = await db.execute(select(Customer))
        customers = result.scalars().all()
        
        return [
            {
                "id": str(customer.id),
                "customer_code": customer.customer_code,
                "name": customer.name,
                "email": customer.email,
                "type": customer.type,
                "status": customer.status
            }
            for customer in customers
        ]
    except Exception as e:
        logger.error(f"Error in test endpoint: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve test customers: {str(e)}"
        )

# Customer CRUD endpoints - ALL AUTH REMOVED
@router.post("/", response_model=Customer, status_code=status.HTTP_201_CREATED)
async def create_customer(
    customer: CustomerCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new customer. AUTH REMOVED."""
    try:
        service = CustomerService(db)
        result = await service.create_customer(
            customer_data=customer,
            created_by="system"  # AUTH REMOVED: was current_user.email
        )
        logger.info(f"Customer created: {result.customer_code}")
        return result
    except ValueError as e:
        logger.warning(f"Customer creation failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error creating customer: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create customer"
        )

@router.get("/", response_model=CustomerSearchResult)
async def search_customers(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(25, ge=1, le=100, description="Items per page"),
    name: Optional[str] = Query(None, description="Filter by name"),
    customer_type: Optional[str] = Query(None, alias="type", description="Filter by customer type"),
    customer_status: Optional[str] = Query(None, alias="status", description="Filter by status"),
    city: Optional[str] = Query(None, description="Filter by city"),
    country: Optional[str] = Query(None, description="Filter by country"),
    branch_id: Optional[int] = Query(None, description="Filter by branch ID"),
    db: AsyncSession = Depends(get_db)
):
    """Search customers with filters and pagination. AUTH REMOVED."""
    try:
        # Build filters - simplified without auth
        filters = CustomerFilter(
            name=name,
            # type=customer_type,  # Commented out due to type conflicts
            # status=customer_status,  # Commented out due to type conflicts
            city=city,
            country=country,
            branch_id=branch_id
        )
        
        service = CustomerService(db)
        customers, total = await service.search_customers(
            filters=filters,
            page=page,
            page_size=page_size
        )
        
        # Calculate pagination info
        total_pages = (total + page_size - 1) // page_size
        
        # Convert to summary format for listing
        customer_summaries = [
            CustomerSummary.model_validate(customer) for customer in customers
        ]
        
        return CustomerSearchResult(
            customers=customer_summaries,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
    except Exception as e:
        logger.error(f"Error searching customers: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to search customers"
        )

@router.get("/{customer_id}", response_model=Customer)
async def get_customer(
    customer_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Get a specific customer by ID. AUTH REMOVED."""
    try:
        service = CustomerService(db)
        customer = await service.get_customer(customer_id)
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found"
            )
        return Customer.model_validate(customer)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving customer {customer_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve customer"
        )

@router.put("/{customer_id}", response_model=Customer)
async def update_customer(
    customer_id: UUID,
    customer_update: CustomerUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update a customer. AUTH REMOVED."""
    try:
        service = CustomerService(db)
        result = await service.update_customer(
            customer_id=customer_id,
            customer_data=customer_update,
            updated_by="system"  # AUTH REMOVED: was current_user.email
        )
        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found"
            )
        logger.info(f"Customer updated: {result.customer_code}")
        return Customer.model_validate(result)
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Customer update failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error updating customer {customer_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update customer"
        )

@router.delete("/{customer_id}")
async def delete_customer(
    customer_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Delete a customer. AUTH REMOVED."""
    try:
        service = CustomerService(db)
        success = await service.delete_customer(customer_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found"
            )
        logger.info(f"Customer deleted: {customer_id}")
        return {"message": "Customer deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting customer {customer_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete customer"
        )

@router.get("/stats/summary", response_model=CustomerStats)
async def get_customer_stats(
    db: AsyncSession = Depends(get_db)
):
    """Get customer statistics summary. AUTH REMOVED."""
    try:
        service = CustomerService(db)
        stats = await service.get_customer_stats()
        return CustomerStats.model_validate(stats)
    except Exception as e:
        logger.error(f"Error retrieving customer stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve customer statistics"
        )
