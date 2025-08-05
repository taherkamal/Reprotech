"""
MONITORING API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.monitoring import MonitoringCreate, MonitoringUpdate, MonitoringResponse
from app.crud.monitoring import monitoring_crud

router = APIRouter()


@router.get("/", response_model=List[MonitoringResponse])
def get_monitoring_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of monitoring records"""
    items = monitoring_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{monitoring_id}}", response_model=MonitoringResponse)
def get_monitoring(
    monitoring_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific monitoring record"""
    item = monitoring_crud.get(db, id=monitoring_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Monitoring not found"
        )
    return item


@router.post("/", response_model=MonitoringResponse)
def create_monitoring(
    monitoring_data: MonitoringCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new monitoring record"""
    return monitoring_crud.create(db, obj_in=monitoring_data)


@router.put("/{{monitoring_id}}", response_model=MonitoringResponse)
def update_monitoring(
    monitoring_id: int,
    monitoring_data: MonitoringUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update monitoring record"""
    item = monitoring_crud.get(db, id=monitoring_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Monitoring not found"
        )
    return monitoring_crud.update(db, db_obj=item, obj_in=monitoring_data)


@router.delete("/{{monitoring_id}}")
def delete_monitoring(
    monitoring_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete monitoring record"""
    item = monitoring_crud.get(db, id=monitoring_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Monitoring not found"
        )
    monitoring_crud.remove(db, id=monitoring_id)
    return {{"message": "Monitoring deleted successfully"}}
