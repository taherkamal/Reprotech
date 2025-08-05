"""
INVENTORY API endpoints
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.inventory import InventoryCreate, InventoryUpdate, InventoryResponse
from app.crud.inventory import inventory_crud

router = APIRouter()


@router.get("/", response_model=List[InventoryResponse])
def get_inventory_list(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of inventory records"""
    items = inventory_crud.get_multi(db, skip=skip, limit=limit)
    return items


@router.get("/{{inventory_id}}", response_model=InventoryResponse)
def get_inventory(
    inventory_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific inventory record"""
    item = inventory_crud.get(db, id=inventory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory not found"
        )
    return item


@router.post("/", response_model=InventoryResponse)
def create_inventory(
    inventory_data: InventoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new inventory record"""
    return inventory_crud.create(db, obj_in=inventory_data)


@router.put("/{{inventory_id}}", response_model=InventoryResponse)
def update_inventory(
    inventory_id: int,
    inventory_data: InventoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update inventory record"""
    item = inventory_crud.get(db, id=inventory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory not found"
        )
    return inventory_crud.update(db, db_obj=item, obj_in=inventory_data)


@router.delete("/{{inventory_id}}")
def delete_inventory(
    inventory_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete inventory record"""
    item = inventory_crud.get(db, id=inventory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory not found"
        )
    inventory_crud.remove(db, id=inventory_id)
    return {{"message": "Inventory deleted successfully"}}
