"""
INVENTORY schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class InventoryBase(BaseModel):
    """Base inventory schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class InventoryCreate(InventoryBase):
    """Schema for creating inventory"""
    pass


class InventoryUpdate(InventoryBase):
    """Schema for updating inventory"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class InventoryResponse(InventoryBase):
    """Schema for inventory response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
