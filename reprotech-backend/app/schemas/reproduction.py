"""
REPRODUCTION schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class ReproductionBase(BaseModel):
    """Base reproduction schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class ReproductionCreate(ReproductionBase):
    """Schema for creating reproduction"""
    pass


class ReproductionUpdate(ReproductionBase):
    """Schema for updating reproduction"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class ReproductionResponse(ReproductionBase):
    """Schema for reproduction response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
