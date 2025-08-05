from datetime import datetime
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict, computed_field
from app.models.customer import CustomerType, CustomerStatus, ContactType

# Base schemas
class CustomerContactBase(BaseModel):
    contact_type: ContactType = ContactType.PRIMARY
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    title: Optional[str] = Field(None, max_length=100)
    department: Optional[str] = Field(None, max_length=100)
    email: Optional[str] = None
    phone: Optional[str] = Field(None, max_length=20)
    mobile: Optional[str] = Field(None, max_length=20)
    notes: Optional[str] = None
    is_primary: bool = False
    is_active: bool = True

class CustomerContactCreate(CustomerContactBase):
    pass

class CustomerContactUpdate(BaseModel):
    contact_type: Optional[ContactType] = None
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, min_length=1, max_length=100)
    title: Optional[str] = Field(None, max_length=100)
    department: Optional[str] = Field(None, max_length=100)
    email: Optional[str] = None
    phone: Optional[str] = Field(None, max_length=20)
    mobile: Optional[str] = Field(None, max_length=20)
    notes: Optional[str] = None
    is_primary: Optional[bool] = None
    is_active: Optional[bool] = None

class CustomerContact(CustomerContactBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    customer_id: UUID
    created_at: datetime
    updated_at: datetime

# Customer schemas
class CustomerBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    type: CustomerType = CustomerType.INDIVIDUAL
    status: CustomerStatus = CustomerStatus.PENDING
    email: Optional[str] = None
    phone: Optional[str] = Field(None, max_length=20)
    mobile: Optional[str] = Field(None, max_length=20)
    fax: Optional[str] = Field(None, max_length=20)
    website: Optional[str] = Field(None, max_length=200)
    address_line1: Optional[str] = Field(None, max_length=200)
    address_line2: Optional[str] = Field(None, max_length=200)
    city: Optional[str] = Field(None, max_length=100)
    state_province: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=20)
    country: Optional[str] = Field("Saudi Arabia", max_length=100)
    tax_id: Optional[str] = Field(None, max_length=50)
    commercial_registration: Optional[str] = Field(None, max_length=50)
    business_license: Optional[str] = Field(None, max_length=50)
    notes: Optional[str] = None
    credit_limit: Optional[int] = Field(None, ge=0)  # In halalas
    payment_terms: Optional[int] = Field(None, ge=0)  # Days
    branch_id: Optional[int] = None
    created_by: Optional[str] = Field(None, max_length=100)
    updated_by: Optional[str] = Field(None, max_length=100)

class CustomerCreate(CustomerBase):
    customer_code: Optional[str] = Field(None, max_length=50)  # Auto-generated if not provided
    contacts: Optional[List[CustomerContactCreate]] = []

class CustomerUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    type: Optional[CustomerType] = None
    status: Optional[CustomerStatus] = None
    email: Optional[str] = None
    phone: Optional[str] = Field(None, max_length=20)
    mobile: Optional[str] = Field(None, max_length=20)
    fax: Optional[str] = Field(None, max_length=20)
    website: Optional[str] = Field(None, max_length=200)
    address_line1: Optional[str] = Field(None, max_length=200)
    address_line2: Optional[str] = Field(None, max_length=200)
    city: Optional[str] = Field(None, max_length=100)
    state_province: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=20)
    country: Optional[str] = Field(None, max_length=100)
    tax_id: Optional[str] = Field(None, max_length=50)
    commercial_registration: Optional[str] = Field(None, max_length=50)
    business_license: Optional[str] = Field(None, max_length=50)
    notes: Optional[str] = None
    credit_limit: Optional[int] = Field(None, ge=0)
    payment_terms: Optional[int] = Field(None, ge=0)
    branch_id: Optional[int] = None
    updated_by: Optional[str] = Field(None, max_length=100)

# Customer response with relationships
class Customer(CustomerBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    customer_code: str
    created_at: datetime
    updated_at: datetime
    contacts: List[CustomerContact] = []
    animals_count: int = 0  # Manually set by service layer

class CustomerSummary(BaseModel):
    """Lightweight customer summary for listings and references"""
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    customer_code: str
    name: str
    type: CustomerType
    status: CustomerStatus
    email: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None
    animals_count: int = 0  # Manually set by service layer
    created_at: datetime

# Search and filter schemas
class CustomerFilter(BaseModel):
    name: Optional[str] = None
    type: Optional[CustomerType] = None
    status: Optional[CustomerStatus] = None
    city: Optional[str] = None
    country: Optional[str] = None
    branch_id: Optional[int] = None
    created_after: Optional[datetime] = None
    created_before: Optional[datetime] = None

class CustomerSearchResult(BaseModel):
    customers: List[CustomerSummary]
    total: int
    page: int
    page_size: int
    total_pages: int

# Statistics schema
class CustomerStats(BaseModel):
    total_customers: int
    active_customers: int
    pending_customers: int
    inactive_customers: int
    customers_by_type: dict
    customers_by_city: dict
    recent_registrations: int  # Last 30 days 