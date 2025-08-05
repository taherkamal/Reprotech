"""
GENOMICS API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.genomics import GenomicsCreate, GenomicsUpdate, GenomicsResponse
from app.crud.genomics import genomics_crud

router = APIRouter()


@router.get("/", response_model=List[GenomicsResponse])
def get_genomics_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of genomics records"""
    items = genomics_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{genomics_id}}", response_model=GenomicsResponse)
def get_genomics(
    genomics_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific genomics record"""
    item = genomics_crud.get(db, id=genomics_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Genomics not found"
        )
    return item


@router.post("/", response_model=GenomicsResponse)
def create_genomics(
    genomics_data: GenomicsCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new genomics record"""
    return genomics_crud.create(db, obj_in=genomics_data)


@router.put("/{{genomics_id}}", response_model=GenomicsResponse)
def update_genomics(
    genomics_id: int,
    genomics_data: GenomicsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update genomics record"""
    item = genomics_crud.get(db, id=genomics_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Genomics not found"
        )
    return genomics_crud.update(db, db_obj=item, obj_in=genomics_data)


@router.delete("/{{genomics_id}}")
def delete_genomics(
    genomics_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete genomics record"""
    item = genomics_crud.get(db, id=genomics_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Genomics not found"
        )
    genomics_crud.remove(db, id=genomics_id)
    return {{"message": "Genomics deleted successfully"}}
