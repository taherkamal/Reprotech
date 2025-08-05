"""
TENDERS API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.tenders import TendersCreate, TendersUpdate, TendersResponse
from app.crud.tenders import tenders_crud

router = APIRouter()


@router.get("/", response_model=List[TendersResponse])
def get_tenders_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of tenders records"""
    items = tenders_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{tenders_id}}", response_model=TendersResponse)
def get_tenders(
    tenders_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific tenders record"""
    item = tenders_crud.get(db, id=tenders_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tenders not found"
        )
    return item


@router.post("/", response_model=TendersResponse)
def create_tenders(
    tenders_data: TendersCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new tenders record"""
    return tenders_crud.create(db, obj_in=tenders_data)


@router.put("/{{tenders_id}}", response_model=TendersResponse)
def update_tenders(
    tenders_id: int,
    tenders_data: TendersUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update tenders record"""
    item = tenders_crud.get(db, id=tenders_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tenders not found"
        )
    return tenders_crud.update(db, db_obj=item, obj_in=tenders_data)


@router.delete("/{{tenders_id}}")
def delete_tenders(
    tenders_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete tenders record"""
    item = tenders_crud.get(db, id=tenders_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tenders not found"
        )
    tenders_crud.remove(db, id=tenders_id)
    return {{"message": "Tenders deleted successfully"}}
