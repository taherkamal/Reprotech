"""
LABORATORY API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.laboratory import LaboratoryCreate, LaboratoryUpdate, LaboratoryResponse
from app.crud.laboratory import laboratory_crud

router = APIRouter()


@router.get("/", response_model=List[LaboratoryResponse])
def get_laboratory_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of laboratory records"""
    items = laboratory_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{laboratory_id}}", response_model=LaboratoryResponse)
def get_laboratory(
    laboratory_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific laboratory record"""
    item = laboratory_crud.get(db, id=laboratory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Laboratory not found"
        )
    return item


@router.post("/", response_model=LaboratoryResponse)
def create_laboratory(
    laboratory_data: LaboratoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new laboratory record"""
    return laboratory_crud.create(db, obj_in=laboratory_data)


@router.put("/{{laboratory_id}}", response_model=LaboratoryResponse)
def update_laboratory(
    laboratory_id: int,
    laboratory_data: LaboratoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update laboratory record"""
    item = laboratory_crud.get(db, id=laboratory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Laboratory not found"
        )
    return laboratory_crud.update(db, db_obj=item, obj_in=laboratory_data)


@router.delete("/{{laboratory_id}}")
def delete_laboratory(
    laboratory_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete laboratory record"""
    item = laboratory_crud.get(db, id=laboratory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Laboratory not found"
        )
    laboratory_crud.remove(db, id=laboratory_id)
    return {{"message": "Laboratory deleted successfully"}}
