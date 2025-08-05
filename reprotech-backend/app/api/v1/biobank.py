"""
BIOBANK API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.biobank import BiobankCreate, BiobankUpdate, BiobankResponse
from app.crud.biobank import biobank_crud

router = APIRouter()


@router.get("/", response_model=List[BiobankResponse])
def get_biobank_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of biobank records"""
    items = biobank_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{biobank_id}}", response_model=BiobankResponse)
def get_biobank(
    biobank_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific biobank record"""
    item = biobank_crud.get(db, id=biobank_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Biobank not found"
        )
    return item


@router.post("/", response_model=BiobankResponse)
def create_biobank(
    biobank_data: BiobankCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new biobank record"""
    return biobank_crud.create(db, obj_in=biobank_data)


@router.put("/{{biobank_id}}", response_model=BiobankResponse)
def update_biobank(
    biobank_id: int,
    biobank_data: BiobankUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update biobank record"""
    item = biobank_crud.get(db, id=biobank_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Biobank not found"
        )
    return biobank_crud.update(db, db_obj=item, obj_in=biobank_data)


@router.delete("/{{biobank_id}}")
def delete_biobank(
    biobank_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete biobank record"""
    item = biobank_crud.get(db, id=biobank_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Biobank not found"
        )
    biobank_crud.remove(db, id=biobank_id)
    return {{"message": "Biobank deleted successfully"}}
