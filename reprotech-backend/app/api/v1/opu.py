"""
OPU API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.opu import OpuCreate, OpuUpdate, OpuResponse
from app.crud.opu import opu_crud

router = APIRouter()


@router.get("/", response_model=List[OpuResponse])
def get_opu_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of opu records"""
    items = opu_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{opu_id}}", response_model=OpuResponse)
def get_opu(
    opu_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific opu record"""
    item = opu_crud.get(db, id=opu_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Opu not found"
        )
    return item


@router.post("/", response_model=OpuResponse)
def create_opu(
    opu_data: OpuCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new opu record"""
    return opu_crud.create(db, obj_in=opu_data)


@router.put("/{{opu_id}}", response_model=OpuResponse)
def update_opu(
    opu_id: int,
    opu_data: OpuUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update opu record"""
    item = opu_crud.get(db, id=opu_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Opu not found"
        )
    return opu_crud.update(db, db_obj=item, obj_in=opu_data)


@router.delete("/{{opu_id}}")
def delete_opu(
    opu_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete opu record"""
    item = opu_crud.get(db, id=opu_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Opu not found"
        )
    opu_crud.remove(db, id=opu_id)
    return {{"message": "Opu deleted successfully"}}
