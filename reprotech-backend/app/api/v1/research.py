"""
RESEARCH API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.research import ResearchCreate, ResearchUpdate, ResearchResponse
from app.crud.research import research_crud

router = APIRouter()


@router.get("/", response_model=List[ResearchResponse])
def get_research_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of research records"""
    items = research_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{research_id}}", response_model=ResearchResponse)
def get_research(
    research_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific research record"""
    item = research_crud.get(db, id=research_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Research not found"
        )
    return item


@router.post("/", response_model=ResearchResponse)
def create_research(
    research_data: ResearchCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new research record"""
    return research_crud.create(db, obj_in=research_data)


@router.put("/{{research_id}}", response_model=ResearchResponse)
def update_research(
    research_id: int,
    research_data: ResearchUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update research record"""
    item = research_crud.get(db, id=research_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Research not found"
        )
    return research_crud.update(db, db_obj=item, obj_in=research_data)


@router.delete("/{{research_id}}")
def delete_research(
    research_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete research record"""
    item = research_crud.get(db, id=research_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Research not found"
        )
    research_crud.remove(db, id=research_id)
    return {{"message": "Research deleted successfully"}}
