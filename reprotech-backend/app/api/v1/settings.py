"""
SETTINGS API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.settings import SettingsCreate, SettingsUpdate, SettingsResponse
from app.crud.settings import settings_crud

router = APIRouter()


@router.get("/", response_model=List[SettingsResponse])
def get_settings_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of settings records"""
    items = settings_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{settings_id}}", response_model=SettingsResponse)
def get_settings(
    settings_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific settings record"""
    item = settings_crud.get(db, id=settings_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Settings not found"
        )
    return item


@router.post("/", response_model=SettingsResponse)
def create_settings(
    settings_data: SettingsCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new settings record"""
    return settings_crud.create(db, obj_in=settings_data)


@router.put("/{{settings_id}}", response_model=SettingsResponse)
def update_settings(
    settings_id: int,
    settings_data: SettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update settings record"""
    item = settings_crud.get(db, id=settings_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Settings not found"
        )
    return settings_crud.update(db, db_obj=item, obj_in=settings_data)


@router.delete("/{{settings_id}}")
def delete_settings(
    settings_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete settings record"""
    item = settings_crud.get(db, id=settings_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Settings not found"
        )
    settings_crud.remove(db, id=settings_id)
    return {{"message": "Settings deleted successfully"}}
