"""
TENDERS schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class TendersBase(BaseModel):
    """Base tenders schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class TendersCreate(TendersBase):
    """Schema for creating tenders"""
    pass


class TendersUpdate(TendersBase):
    """Schema for updating tenders"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class TendersResponse(TendersBase):
    """Schema for tenders response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
