"""
SAMPLES schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class SamplesBase(BaseModel):
    """Base samples schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class SamplesCreate(SamplesBase):
    """Schema for creating samples"""
    pass


class SamplesUpdate(SamplesBase):
    """Schema for updating samples"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class SamplesResponse(SamplesBase):
    """Schema for samples response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
