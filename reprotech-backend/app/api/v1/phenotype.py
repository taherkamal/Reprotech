"""
PHENOTYPE API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.phenotype import PhenotypeCreate, PhenotypeUpdate, PhenotypeResponse
from app.crud.phenotype import phenotype_crud

router = APIRouter()


@router.get("/", response_model=List[PhenotypeResponse])
def get_phenotype_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of phenotype records"""
    items = phenotype_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{phenotype_id}}", response_model=PhenotypeResponse)
def get_phenotype(
    phenotype_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific phenotype record"""
    item = phenotype_crud.get(db, id=phenotype_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Phenotype not found"
        )
    return item


@router.post("/", response_model=PhenotypeResponse)
def create_phenotype(
    phenotype_data: PhenotypeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new phenotype record"""
    return phenotype_crud.create(db, obj_in=phenotype_data)


@router.put("/{{phenotype_id}}", response_model=PhenotypeResponse)
def update_phenotype(
    phenotype_id: int,
    phenotype_data: PhenotypeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update phenotype record"""
    item = phenotype_crud.get(db, id=phenotype_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Phenotype not found"
        )
    return phenotype_crud.update(db, db_obj=item, obj_in=phenotype_data)


@router.delete("/{{phenotype_id}}")
def delete_phenotype(
    phenotype_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete phenotype record"""
    item = phenotype_crud.get(db, id=phenotype_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Phenotype not found"
        )
    phenotype_crud.remove(db, id=phenotype_id)
    return {{"message": "Phenotype deleted successfully"}}
