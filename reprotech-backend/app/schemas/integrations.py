"""
INTEGRATIONS schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class IntegrationsBase(BaseModel):
    """Base integrations schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class IntegrationsCreate(IntegrationsBase):
    """Schema for creating integrations"""
    pass


class IntegrationsUpdate(IntegrationsBase):
    """Schema for updating integrations"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class IntegrationsResponse(IntegrationsBase):
    """Schema for integrations response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
