"""
ANALYTICS API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.analytics import AnalyticsCreate, AnalyticsUpdate, AnalyticsResponse
from app.crud.analytics import analytics_crud

router = APIRouter()


@router.get("/", response_model=List[AnalyticsResponse])
def get_analytics_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of analytics records"""
    items = analytics_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{analytics_id}}", response_model=AnalyticsResponse)
def get_analytics(
    analytics_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific analytics record"""
    item = analytics_crud.get(db, id=analytics_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analytics not found"
        )
    return item


@router.post("/", response_model=AnalyticsResponse)
def create_analytics(
    analytics_data: AnalyticsCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new analytics record"""
    return analytics_crud.create(db, obj_in=analytics_data)


@router.put("/{{analytics_id}}", response_model=AnalyticsResponse)
def update_analytics(
    analytics_id: int,
    analytics_data: AnalyticsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update analytics record"""
    item = analytics_crud.get(db, id=analytics_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analytics not found"
        )
    return analytics_crud.update(db, db_obj=item, obj_in=analytics_data)


@router.delete("/{{analytics_id}}")
def delete_analytics(
    analytics_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete analytics record"""
    item = analytics_crud.get(db, id=analytics_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analytics not found"
        )
    analytics_crud.remove(db, id=analytics_id)
    return {{"message": "Analytics deleted successfully"}}
