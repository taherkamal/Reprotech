"""
LAB RESULTS API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.lab_results import LabResultsCreate, LabResultsUpdate, LabResultsResponse
from app.crud.lab_results import lab_results_crud

router = APIRouter()


@router.get("/", response_model=List[LabResultsResponse])
def get_lab_results_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of lab_results records"""
    items = lab_results_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{lab_results_id}}", response_model=LabResultsResponse)
def get_lab_results(
    lab_results_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific lab_results record"""
    item = lab_results_crud.get(db, id=lab_results_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="LabResults not found"
        )
    return item


@router.post("/", response_model=LabResultsResponse)
def create_lab_results(
    lab_results_data: LabResultsCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new lab_results record"""
    return lab_results_crud.create(db, obj_in=lab_results_data)


@router.put("/{{lab_results_id}}", response_model=LabResultsResponse)
def update_lab_results(
    lab_results_id: int,
    lab_results_data: LabResultsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update lab_results record"""
    item = lab_results_crud.get(db, id=lab_results_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="LabResults not found"
        )
    return lab_results_crud.update(db, db_obj=item, obj_in=lab_results_data)


@router.delete("/{{lab_results_id}}")
def delete_lab_results(
    lab_results_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete lab_results record"""
    item = lab_results_crud.get(db, id=lab_results_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="LabResults not found"
        )
    lab_results_crud.remove(db, id=lab_results_id)
    return {{"message": "LabResults deleted successfully"}}
