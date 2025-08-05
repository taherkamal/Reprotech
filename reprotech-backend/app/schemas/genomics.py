"""
GENOMICS schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class GenomicsBase(BaseModel):
    """Base genomics schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class GenomicsCreate(GenomicsBase):
    """Schema for creating genomics"""
    pass


class GenomicsUpdate(GenomicsBase):
    """Schema for updating genomics"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class GenomicsResponse(GenomicsBase):
    """Schema for genomics response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
