"""
BIOBANK schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class BiobankBase(BaseModel):
    """Base biobank schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class BiobankCreate(BiobankBase):
    """Schema for creating biobank"""
    pass


class BiobankUpdate(BiobankBase):
    """Schema for updating biobank"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class BiobankResponse(BiobankBase):
    """Schema for biobank response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
