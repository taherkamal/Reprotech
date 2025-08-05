"""
SETTINGS schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class SettingsBase(BaseModel):
    """Base settings schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class SettingsCreate(SettingsBase):
    """Schema for creating settings"""
    pass


class SettingsUpdate(SettingsBase):
    """Schema for updating settings"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class SettingsResponse(SettingsBase):
    """Schema for settings response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
