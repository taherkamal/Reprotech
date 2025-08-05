"""
SEMEN API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.semen import SemenCreate, SemenUpdate, SemenResponse
from app.crud.semen import semen_crud

router = APIRouter()


@router.get("/", response_model=List[SemenResponse])
def get_semen_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of semen records"""
    items = semen_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{semen_id}}", response_model=SemenResponse)
def get_semen(
    semen_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific semen record"""
    item = semen_crud.get(db, id=semen_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Semen not found"
        )
    return item


@router.post("/", response_model=SemenResponse)
def create_semen(
    semen_data: SemenCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new semen record"""
    return semen_crud.create(db, obj_in=semen_data)


@router.put("/{{semen_id}}", response_model=SemenResponse)
def update_semen(
    semen_id: int,
    semen_data: SemenUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update semen record"""
    item = semen_crud.get(db, id=semen_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Semen not found"
        )
    return semen_crud.update(db, db_obj=item, obj_in=semen_data)


@router.delete("/{{semen_id}}")
def delete_semen(
    semen_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete semen record"""
    item = semen_crud.get(db, id=semen_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Semen not found"
        )
    semen_crud.remove(db, id=semen_id)
    return {{"message": "Semen deleted successfully"}}
