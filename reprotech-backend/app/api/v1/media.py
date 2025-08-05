"""
MEDIA API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.media import MediaCreate, MediaUpdate, MediaResponse
from app.crud.media import media_crud

router = APIRouter()


@router.get("/", response_model=List[MediaResponse])
def get_media_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of media records"""
    items = media_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{media_id}}", response_model=MediaResponse)
def get_media(
    media_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific media record"""
    item = media_crud.get(db, id=media_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media not found"
        )
    return item


@router.post("/", response_model=MediaResponse)
def create_media(
    media_data: MediaCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new media record"""
    return media_crud.create(db, obj_in=media_data)


@router.put("/{{media_id}}", response_model=MediaResponse)
def update_media(
    media_id: int,
    media_data: MediaUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update media record"""
    item = media_crud.get(db, id=media_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media not found"
        )
    return media_crud.update(db, db_obj=item, obj_in=media_data)


@router.delete("/{{media_id}}")
def delete_media(
    media_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete media record"""
    item = media_crud.get(db, id=media_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media not found"
        )
    media_crud.remove(db, id=media_id)
    return {{"message": "Media deleted successfully"}}
