"""
LAB RESULTS schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class LabResultsBase(BaseModel):
    """Base lab_results schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class LabResultsCreate(LabResultsBase):
    """Schema for creating lab_results"""
    pass


class LabResultsUpdate(LabResultsBase):
    """Schema for updating lab_results"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class LabResultsResponse(LabResultsBase):
    """Schema for lab_results response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
