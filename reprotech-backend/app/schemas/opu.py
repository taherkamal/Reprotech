"""
OPU schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class OpuBase(BaseModel):
    """Base opu schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class OpuCreate(OpuBase):
    """Schema for creating opu"""
    pass


class OpuUpdate(OpuBase):
    """Schema for updating opu"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class OpuResponse(OpuBase):
    """Schema for opu response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
