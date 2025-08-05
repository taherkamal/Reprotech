"""
VACCINATIONS API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.vaccinations import VaccinationsCreate, VaccinationsUpdate, VaccinationsResponse
from app.crud.vaccinations import vaccinations_crud

router = APIRouter()


@router.get("/", response_model=List[VaccinationsResponse])
def get_vaccinations_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of vaccinations records"""
    items = vaccinations_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{vaccinations_id}}", response_model=VaccinationsResponse)
def get_vaccinations(
    vaccinations_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific vaccinations record"""
    item = vaccinations_crud.get(db, id=vaccinations_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vaccinations not found"
        )
    return item


@router.post("/", response_model=VaccinationsResponse)
def create_vaccinations(
    vaccinations_data: VaccinationsCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new vaccinations record"""
    return vaccinations_crud.create(db, obj_in=vaccinations_data)


@router.put("/{{vaccinations_id}}", response_model=VaccinationsResponse)
def update_vaccinations(
    vaccinations_id: int,
    vaccinations_data: VaccinationsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update vaccinations record"""
    item = vaccinations_crud.get(db, id=vaccinations_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vaccinations not found"
        )
    return vaccinations_crud.update(db, db_obj=item, obj_in=vaccinations_data)


@router.delete("/{{vaccinations_id}}")
def delete_vaccinations(
    vaccinations_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete vaccinations record"""
    item = vaccinations_crud.get(db, id=vaccinations_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vaccinations not found"
        )
    vaccinations_crud.remove(db, id=vaccinations_id)
    return {{"message": "Vaccinations deleted successfully"}}
