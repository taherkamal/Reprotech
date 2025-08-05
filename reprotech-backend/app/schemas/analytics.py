"""
ANALYTICS schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class AnalyticsBase(BaseModel):
    """Base analytics schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class AnalyticsCreate(AnalyticsBase):
    """Schema for creating analytics"""
    pass


class AnalyticsUpdate(AnalyticsBase):
    """Schema for updating analytics"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class AnalyticsResponse(AnalyticsBase):
    """Schema for analytics response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
