"""
REPRODUCTION API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.reproduction import ReproductionCreate, ReproductionUpdate, ReproductionResponse
from app.crud.reproduction import reproduction_crud

router = APIRouter()


@router.get("/", response_model=List[ReproductionResponse])
def get_reproduction_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of reproduction records"""
    items = reproduction_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{reproduction_id}}", response_model=ReproductionResponse)
def get_reproduction(
    reproduction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific reproduction record"""
    item = reproduction_crud.get(db, id=reproduction_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reproduction not found"
        )
    return item


@router.post("/", response_model=ReproductionResponse)
def create_reproduction(
    reproduction_data: ReproductionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new reproduction record"""
    return reproduction_crud.create(db, obj_in=reproduction_data)


@router.put("/{{reproduction_id}}", response_model=ReproductionResponse)
def update_reproduction(
    reproduction_id: int,
    reproduction_data: ReproductionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update reproduction record"""
    item = reproduction_crud.get(db, id=reproduction_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reproduction not found"
        )
    return reproduction_crud.update(db, db_obj=item, obj_in=reproduction_data)


@router.delete("/{{reproduction_id}}")
def delete_reproduction(
    reproduction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete reproduction record"""
    item = reproduction_crud.get(db, id=reproduction_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reproduction not found"
        )
    reproduction_crud.remove(db, id=reproduction_id)
    return {{"message": "Reproduction deleted successfully"}}
