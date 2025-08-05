"""
MILKING API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.milking import MilkingCreate, MilkingUpdate, MilkingResponse
from app.crud.milking import milking_crud

router = APIRouter()


@router.get("/", response_model=List[MilkingResponse])
def get_milking_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of milking records"""
    items = milking_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{milking_id}}", response_model=MilkingResponse)
def get_milking(
    milking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific milking record"""
    item = milking_crud.get(db, id=milking_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milking not found"
        )
    return item


@router.post("/", response_model=MilkingResponse)
def create_milking(
    milking_data: MilkingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new milking record"""
    return milking_crud.create(db, obj_in=milking_data)


@router.put("/{{milking_id}}", response_model=MilkingResponse)
def update_milking(
    milking_id: int,
    milking_data: MilkingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update milking record"""
    item = milking_crud.get(db, id=milking_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milking not found"
        )
    return milking_crud.update(db, db_obj=item, obj_in=milking_data)


@router.delete("/{{milking_id}}")
def delete_milking(
    milking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete milking record"""
    item = milking_crud.get(db, id=milking_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milking not found"
        )
    milking_crud.remove(db, id=milking_id)
    return {{"message": "Milking deleted successfully"}}
