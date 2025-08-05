"""
RESEARCH schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class ResearchBase(BaseModel):
    """Base research schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class ResearchCreate(ResearchBase):
    """Schema for creating research"""
    pass


class ResearchUpdate(ResearchBase):
    """Schema for updating research"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class ResearchResponse(ResearchBase):
    """Schema for research response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
