"""
MILKING schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class MilkingBase(BaseModel):
    """Base milking schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class MilkingCreate(MilkingBase):
    """Schema for creating milking"""
    pass


class MilkingUpdate(MilkingBase):
    """Schema for updating milking"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class MilkingResponse(MilkingBase):
    """Schema for milking response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
