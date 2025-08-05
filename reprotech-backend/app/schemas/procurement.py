"""
PROCUREMENT schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class ProcurementBase(BaseModel):
    """Base procurement schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class ProcurementCreate(ProcurementBase):
    """Schema for creating procurement"""
    pass


class ProcurementUpdate(ProcurementBase):
    """Schema for updating procurement"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class ProcurementResponse(ProcurementBase):
    """Schema for procurement response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
