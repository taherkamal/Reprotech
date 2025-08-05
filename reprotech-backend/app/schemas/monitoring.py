"""
MONITORING schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class MonitoringBase(BaseModel):
    """Base monitoring schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class MonitoringCreate(MonitoringBase):
    """Schema for creating monitoring"""
    pass


class MonitoringUpdate(MonitoringBase):
    """Schema for updating monitoring"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class MonitoringResponse(MonitoringBase):
    """Schema for monitoring response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
