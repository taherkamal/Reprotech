"""
Customer model for animal ownership.
"""

from datetime import datetime
from sqlalchemy import Column, String, Text, Boolean, DateTime, Integer, ForeignKey, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base

class CustomerType(str, enum.Enum):
    INDIVIDUAL = "individual"
    COMPANY = "company"
    GOVERNMENT = "government"
    RESEARCH = "research"
    FARM = "farm"

class CustomerStatus(str, enum.Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    PENDING = "pending"
    SUSPENDED = "suspended"

class ContactType(str, enum.Enum):
    PRIMARY = "primary"
    BILLING = "billing"
    TECHNICAL = "technical"
    EMERGENCY = "emergency"

class Customer(Base):
    __tablename__ = "customers"

    # Primary identification
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    customer_code = Column(String(50), unique=True, nullable=False, index=True)
    
    # Basic information
    name = Column(String(200), nullable=False, index=True)
    type = Column(SQLEnum(CustomerType), nullable=False, default=CustomerType.INDIVIDUAL)
    status = Column(SQLEnum(CustomerStatus), nullable=False, default=CustomerStatus.PENDING)
    
    # Contact information
    email = Column(String(100), nullable=True, index=True)
    phone = Column(String(20), nullable=True)
    mobile = Column(String(20), nullable=True)
    fax = Column(String(20), nullable=True)
    website = Column(String(200), nullable=True)
    
    # Address information
    address_line1 = Column(String(200), nullable=True)
    address_line2 = Column(String(200), nullable=True)
    city = Column(String(100), nullable=True)
    state_province = Column(String(100), nullable=True)
    postal_code = Column(String(20), nullable=True)
    country = Column(String(100), nullable=True, default="Saudi Arabia")
    
    # Business information
    tax_id = Column(String(50), nullable=True)
    commercial_registration = Column(String(50), nullable=True)
    business_license = Column(String(50), nullable=True)
    
    # Additional details
    notes = Column(Text, nullable=True)
    credit_limit = Column(Integer, nullable=True)  # In smallest currency unit (halalas)
    payment_terms = Column(Integer, nullable=True)  # Days
    
    # Branch assignment
    branch_id = Column(Integer, ForeignKey("branches.id"), nullable=True)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    created_by = Column(String(100), nullable=True)
    updated_by = Column(String(100), nullable=True)
    
    # Relationships
    branch = relationship("Branch", back_populates="customers")
    animals = relationship("Animal", back_populates="customer")
    contacts = relationship("CustomerContact", back_populates="customer", cascade="all, delete-orphan")
    
    # Finance relationships (temporarily disabled)
    # invoices = relationship("Invoice", back_populates="customer")

    def __repr__(self):
        return f"<Customer(id={self.id}, code={self.customer_code}, name={self.name})>"

class CustomerContact(Base):
    __tablename__ = "customer_contacts"

    # Primary identification
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    customer_id = Column(UUID(as_uuid=True), ForeignKey("customers.id"), nullable=False)
    
    # Contact details
    contact_type = Column(SQLEnum(ContactType), nullable=False, default=ContactType.PRIMARY)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    title = Column(String(100), nullable=True)
    department = Column(String(100), nullable=True)
    
    # Contact information
    email = Column(String(100), nullable=True)
    phone = Column(String(20), nullable=True)
    mobile = Column(String(20), nullable=True)
    
    # Additional details
    notes = Column(Text, nullable=True)
    is_primary = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relationships
    customer = relationship("Customer", back_populates="contacts")

    def __repr__(self):
        return f"<CustomerContact(id={self.id}, name={self.first_name} {self.last_name}, type={self.contact_type})>" 