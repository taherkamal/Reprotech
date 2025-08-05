"""
SAMPLES API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.samples import SamplesCreate, SamplesUpdate, SamplesResponse
from app.crud.samples import samples_crud

router = APIRouter()


@router.get("/", response_model=List[SamplesResponse])
def get_samples_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of samples records"""
    items = samples_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{samples_id}}", response_model=SamplesResponse)
def get_samples(
    samples_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific samples record"""
    item = samples_crud.get(db, id=samples_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Samples not found"
        )
    return item


@router.post("/", response_model=SamplesResponse)
def create_samples(
    samples_data: SamplesCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new samples record"""
    return samples_crud.create(db, obj_in=samples_data)


@router.put("/{{samples_id}}", response_model=SamplesResponse)
def update_samples(
    samples_id: int,
    samples_data: SamplesUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update samples record"""
    item = samples_crud.get(db, id=samples_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Samples not found"
        )
    return samples_crud.update(db, db_obj=item, obj_in=samples_data)


@router.delete("/{{samples_id}}")
def delete_samples(
    samples_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete samples record"""
    item = samples_crud.get(db, id=samples_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Samples not found"
        )
    samples_crud.remove(db, id=samples_id)
    return {{"message": "Samples deleted successfully"}}
