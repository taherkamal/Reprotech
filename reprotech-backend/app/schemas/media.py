"""
MEDIA schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class MediaBase(BaseModel):
    """Base media schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class MediaCreate(MediaBase):
    """Schema for creating media"""
    pass


class MediaUpdate(MediaBase):
    """Schema for updating media"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class MediaResponse(MediaBase):
    """Schema for media response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
