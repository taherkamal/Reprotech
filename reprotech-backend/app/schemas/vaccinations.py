"""
VACCINATIONS schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class VaccinationsBase(BaseModel):
    """Base vaccinations schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class VaccinationsCreate(VaccinationsBase):
    """Schema for creating vaccinations"""
    pass


class VaccinationsUpdate(VaccinationsBase):
    """Schema for updating vaccinations"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class VaccinationsResponse(VaccinationsBase):
    """Schema for vaccinations response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
