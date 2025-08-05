"""
Base Pydantic Schemas
Provides common schema patterns and response formats
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Any, Dict, Generic, TypeVar
from datetime import datetime
from enum import Enum

T = TypeVar('T')

class BaseSchema(BaseModel):
    """Base schema with common configuration"""
    class Config:
        from_attributes = True
        arbitrary_types_allowed = True
        use_enum_values = True

class TimestampMixin(BaseSchema):
    """Mixin for models with timestamp fields"""
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class PaginationParams(BaseSchema):
    """Pagination parameters for list endpoints"""
    page: int = Field(default=1, ge=1, description="Page number")
    limit: int = Field(default=20, ge=1, le=100, description="Items per page")
    search: Optional[str] = Field(default=None, description="Search term")

class PaginatedResponse(BaseSchema, Generic[T]):
    """Generic paginated response"""
    items: List[T] = Field(description="List of items")
    total: int = Field(description="Total number of items")
    page: int = Field(description="Current page number")
    pages: int = Field(description="Total number of pages")
    per_page: int = Field(description="Items per page")
    has_next: bool = Field(description="Whether there are more pages")
    has_prev: bool = Field(description="Whether there are previous pages")

class SuccessResponse(BaseSchema, Generic[T]):
    """Generic success response"""
    success: bool = Field(default=True, description="Success status")
    data: Optional[T] = Field(default=None, description="Response data")
    message: str = Field(default="Operation successful", description="Success message")
    timestamp: datetime = Field(default_factory=datetime.utcnow, description="Response timestamp")

class ErrorResponse(BaseSchema):
    """Error response format"""
    success: bool = Field(default=False, description="Success status")
    error: str = Field(description="Error message")
    code: Optional[str] = Field(default=None, description="Error code")
    details: Optional[Dict[str, Any]] = Field(default=None, description="Error details")
    timestamp: datetime = Field(default_factory=datetime.utcnow, description="Error timestamp")

class HealthResponse(BaseSchema):
    """Health check response"""
    status: str = Field(description="Health status")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    service: str = Field(description="Service name")
    version: str = Field(description="Service version")

# Common enums
class StatusEnum(str, Enum):
    """Generic status enum"""
    ACTIVE = "active"
    INACTIVE = "inactive"
    PENDING = "pending"
    ARCHIVED = "archived"

class RoleEnum(str, Enum):
    """User role enum"""
    ADMIN = "ADMIN"
    VETERINARIAN = "VETERINARIAN"
    TECHNICIAN = "TECHNICIAN"
    USER = "USER"

class SpeciesEnum(str, Enum):
    """Animal species enum"""
    BOVINE = "bovine"
    EQUINE = "equine"
    OVINE = "ovine"
    CAPRINE = "caprine"
    CAMEL = "camel"
    CANINE = "canine"
    FELINE = "feline"

class SexEnum(str, Enum):
    """Animal sex enum"""
    MALE = "male"
    FEMALE = "female"
    UNKNOWN = "unknown"

class CustomerTypeEnum(str, Enum):
    """Customer type enum"""
    INDIVIDUAL = "individual"
    COMPANY = "company"
    FARM = "farm"
    ORGANIZATION = "organization" 