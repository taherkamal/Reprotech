"""
PROCUREMENT API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.procurement import ProcurementCreate, ProcurementUpdate, ProcurementResponse
from app.crud.procurement import procurement_crud

router = APIRouter()


@router.get("/", response_model=List[ProcurementResponse])
def get_procurement_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of procurement records"""
    items = procurement_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{procurement_id}}", response_model=ProcurementResponse)
def get_procurement(
    procurement_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific procurement record"""
    item = procurement_crud.get(db, id=procurement_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Procurement not found"
        )
    return item


@router.post("/", response_model=ProcurementResponse)
def create_procurement(
    procurement_data: ProcurementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new procurement record"""
    return procurement_crud.create(db, obj_in=procurement_data)


@router.put("/{{procurement_id}}", response_model=ProcurementResponse)
def update_procurement(
    procurement_id: int,
    procurement_data: ProcurementUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update procurement record"""
    item = procurement_crud.get(db, id=procurement_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Procurement not found"
        )
    return procurement_crud.update(db, db_obj=item, obj_in=procurement_data)


@router.delete("/{{procurement_id}}")
def delete_procurement(
    procurement_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete procurement record"""
    item = procurement_crud.get(db, id=procurement_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Procurement not found"
        )
    procurement_crud.remove(db, id=procurement_id)
    return {{"message": "Procurement deleted successfully"}}
