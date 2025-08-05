"""
ULTRASOUND schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class UltrasoundBase(BaseModel):
    """Base ultrasound schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class UltrasoundCreate(UltrasoundBase):
    """Schema for creating ultrasound"""
    pass


class UltrasoundUpdate(UltrasoundBase):
    """Schema for updating ultrasound"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class UltrasoundResponse(UltrasoundBase):
    """Schema for ultrasound response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
