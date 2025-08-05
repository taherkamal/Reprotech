"""
SEMEN schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class SemenBase(BaseModel):
    """Base semen schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class SemenCreate(SemenBase):
    """Schema for creating semen"""
    pass


class SemenUpdate(SemenBase):
    """Schema for updating semen"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class SemenResponse(SemenBase):
    """Schema for semen response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
