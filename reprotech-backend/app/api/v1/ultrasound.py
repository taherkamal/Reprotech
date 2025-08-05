"""
ULTRASOUND API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.ultrasound import UltrasoundCreate, UltrasoundUpdate, UltrasoundResponse
from app.crud.ultrasound import ultrasound_crud

router = APIRouter()


@router.get("/", response_model=List[UltrasoundResponse])
def get_ultrasound_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of ultrasound records"""
    items = ultrasound_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{ultrasound_id}}", response_model=UltrasoundResponse)
def get_ultrasound(
    ultrasound_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific ultrasound record"""
    item = ultrasound_crud.get(db, id=ultrasound_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ultrasound not found"
        )
    return item


@router.post("/", response_model=UltrasoundResponse)
def create_ultrasound(
    ultrasound_data: UltrasoundCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new ultrasound record"""
    return ultrasound_crud.create(db, obj_in=ultrasound_data)


@router.put("/{{ultrasound_id}}", response_model=UltrasoundResponse)
def update_ultrasound(
    ultrasound_id: int,
    ultrasound_data: UltrasoundUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update ultrasound record"""
    item = ultrasound_crud.get(db, id=ultrasound_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ultrasound not found"
        )
    return ultrasound_crud.update(db, db_obj=item, obj_in=ultrasound_data)


@router.delete("/{{ultrasound_id}}")
def delete_ultrasound(
    ultrasound_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete ultrasound record"""
    item = ultrasound_crud.get(db, id=ultrasound_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ultrasound not found"
        )
    ultrasound_crud.remove(db, id=ultrasound_id)
    return {{"message": "Ultrasound deleted successfully"}}
