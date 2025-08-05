"""
LABORATORY schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class LaboratoryBase(BaseModel):
    """Base laboratory schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class LaboratoryCreate(LaboratoryBase):
    """Schema for creating laboratory"""
    pass


class LaboratoryUpdate(LaboratoryBase):
    """Schema for updating laboratory"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class LaboratoryResponse(LaboratoryBase):
    """Schema for laboratory response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
