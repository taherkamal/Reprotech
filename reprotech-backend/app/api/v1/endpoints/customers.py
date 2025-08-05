"""
Customer endpoints for the Reprotech API.

This module provides REST API endpoints for customer management including
CRUD operations, search, filtering, statistics, and contact management.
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

# Temporary test endpoint without authentication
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

# Customer CRUD endpoints
@router.post("/", response_model=Customer, status_code=status.HTTP_201_CREATED)
async def create_customer(
    customer: CustomerCreate,
    db: AsyncSession = Depends(get_db)
    # AUTH REMOVED:
):
    """Create a new customer."""
    try:
        service = CustomerService(db)
        result = await service.create_customer(
            customer_data=customer,
            created_by="system"  # AUTH REMOVED: changed from "system"
        )
        # AUTH REMOVED: logger.info(f"Customer created by {"system"}: {result.customer_code}")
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
    type: Optional[str] = Query(None, description="Filter by customer type"),
    status: Optional[str] = Query(None, description="Filter by status"),
    city: Optional[str] = Query(None, description="Filter by city"),
    country: Optional[str] = Query(None, description="Filter by country"),
    branch_id: Optional[int] = Query(None, description="Filter by branch ID"),
    db: AsyncSession = Depends(get_db)
):
    """Search customers with filters and pagination."""
    try:
        # Build filters
        filters = CustomerFilter(
            name=name,
            type=type,
            status=status,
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

@router.get("/stats", response_model=CustomerStats)
async def get_customer_statistics(
    db: AsyncSession = Depends(get_db)
):
    """Get customer statistics."""
    try:
        service = CustomerService(db)
        stats = await service.get_customer_statistics()
        return stats
    except Exception as e:
        logger.error(f"Error getting customer statistics: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get customer statistics"
        )

@router.get("/{customer_id}", response_model=Customer)
async def get_customer(
    customer_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Get a specific customer by ID."""
    try:
        service = CustomerService(db)
        customer = await service.get_customer(customer_id)
        
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found"
            )
        
        return customer
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting customer {customer_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get customer"
        )

@router.get("/code/{customer_code}", response_model=Customer)
async def get_customer_by_code(
    customer_code: str,
    db: AsyncSession = Depends(get_db)
):
    """Get a specific customer by customer code."""
    try:
        service = CustomerService(db)
        customer = await service.get_customer_by_code(customer_code)
        
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found"
            )
        
        return customer
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting customer by code {customer_code}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get customer"
        )

@router.put("/{customer_id}", response_model=Customer)
async def update_customer(
    customer_id: UUID,
    customer_update: CustomerUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update a customer."""
    try:
        service = CustomerService(db)
        customer = await service.update_customer(
            customer_id=customer_id,
            customer_data=customer_update,
            updated_by="system"
        )
        
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found"
            )
        
        logger.info(f"Customer updated by {"system"}: {customer.customer_code}")
        return customer
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Customer update failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error updating customer {customer_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update customer"
        )

@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_customer(
    customer_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Delete a customer."""
    try:
        service = CustomerService(db)
        success = await service.delete_customer(customer_id)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found"
            )
        
        logger.info(f"Customer deleted by {"system"}: {customer_id}")
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Customer deletion failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error deleting customer {customer_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete customer"
        )

# Contact management endpoints
@router.post("/{customer_id}/contacts", response_model=CustomerContact, status_code=status.HTTP_201_CREATED)
async def add_customer_contact(
    customer_id: UUID,
    contact: CustomerContactCreate,
    db: AsyncSession = Depends(get_db)
):
    """Add a new contact to a customer."""
    try:
        service = CustomerService(db)
        result = await service.add_contact(
            customer_id=customer_id,
            contact_data=contact
        )
        logger.info(f"Contact added by {"system"} to customer {customer_id}")
        return result
    except ValueError as e:
        logger.warning(f"Contact creation failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error adding contact to customer {customer_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to add contact"
        )

@router.put("/contacts/{contact_id}", response_model=CustomerContact)
async def update_customer_contact(
    contact_id: UUID,
    contact_update: CustomerContactUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update a customer contact."""
    try:
        service = CustomerService(db)
        contact = await service.update_contact(
            contact_id=contact_id,
            contact_data=contact_update
        )
        
        if not contact:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contact not found"
            )
        
        logger.info(f"Contact updated by {"system"}: {contact_id}")
        return contact
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Contact update failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error updating contact {contact_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update contact"
        )

@router.delete("/contacts/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_customer_contact(
    contact_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Delete a customer contact."""
    try:
        service = CustomerService(db)
        success = await service.delete_contact(contact_id)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contact not found"
            )
        
        logger.info(f"Contact deleted by {"system"}: {contact_id}")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting contact {contact_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete contact"
        ) 