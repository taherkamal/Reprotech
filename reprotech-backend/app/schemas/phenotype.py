"""
PHENOTYPE schemas
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class PhenotypeBase(BaseModel):
    """Base phenotype schema"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class PhenotypeCreate(PhenotypeBase):
    """Schema for creating phenotype"""
    pass


class PhenotypeUpdate(PhenotypeBase):
    """Schema for updating phenotype"""
    name: Optional[str] = None
    is_active: Optional[bool] = None


class PhenotypeResponse(PhenotypeBase):
    """Schema for phenotype response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
