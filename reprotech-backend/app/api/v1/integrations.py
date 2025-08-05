"""
INTEGRATIONS API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.integrations import IntegrationsCreate, IntegrationsUpdate, IntegrationsResponse
from app.crud.integrations import integrations_crud

router = APIRouter()


@router.get("/", response_model=List[IntegrationsResponse])
def get_integrations_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of integrations records"""
    items = integrations_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{integrations_id}}", response_model=IntegrationsResponse)
def get_integrations(
    integrations_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific integrations record"""
    item = integrations_crud.get(db, id=integrations_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Integrations not found"
        )
    return item


@router.post("/", response_model=IntegrationsResponse)
def create_integrations(
    integrations_data: IntegrationsCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new integrations record"""
    return integrations_crud.create(db, obj_in=integrations_data)


@router.put("/{{integrations_id}}", response_model=IntegrationsResponse)
def update_integrations(
    integrations_id: int,
    integrations_data: IntegrationsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update integrations record"""
    item = integrations_crud.get(db, id=integrations_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Integrations not found"
        )
    return integrations_crud.update(db, db_obj=item, obj_in=integrations_data)


@router.delete("/{{integrations_id}}")
def delete_integrations(
    integrations_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete integrations record"""
    item = integrations_crud.get(db, id=integrations_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Integrations not found"
        )
    integrations_crud.remove(db, id=integrations_id)
    return {{"message": "Integrations deleted successfully"}}
