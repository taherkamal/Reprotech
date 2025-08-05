"""
Inventory management models.
Handles inventory items, stock movements, categories, suppliers, and storage locations.
"""

import enum
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Column, String, Integer, DateTime, Boolean, Text, 
    ForeignKey, Float, Enum as SQLEnum
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class ItemStatus(str, enum.Enum):
    """Status of inventory items"""
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    DISCONTINUED = "DISCONTINUED"
    OUT_OF_STOCK = "OUT_OF_STOCK"


class ItemCategory(str, enum.Enum):
    """Categories of inventory items"""
    MEDICATIONS = "MEDICATIONS"
    SUPPLIES = "SUPPLIES"
    EQUIPMENT = "EQUIPMENT"
    FEED = "FEED"
    CHEMICALS = "CHEMICALS"
    OTHER = "OTHER"


class MovementType(str, enum.Enum):
    """Types of stock movements"""
    RECEIPT = "RECEIPT"
    ISSUE = "ISSUE"
    TRANSFER = "TRANSFER"
    ADJUSTMENT = "ADJUSTMENT"
    LOSS = "LOSS"
    RETURN = "RETURN"


class InventoryItem(Base):
    """
    Inventory items in the system.
    """
    __tablename__ = "inventory_items"

    id = Column(Integer, primary_key=True, index=True)
    item_code = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text)
    
    # Categorization
    category = Column(SQLEnum(ItemCategory), nullable=False, index=True)
    subcategory = Column(String(100), index=True)
    
    # Basic properties
    unit_of_measure = Column(String(20), nullable=False)
    unit_cost = Column(Float)
    status = Column(SQLEnum(ItemStatus), default=ItemStatus.ACTIVE, index=True)
    
    # Stock levels
    current_stock = Column(Float, default=0.0)
    minimum_stock = Column(Float, default=0.0)
    maximum_stock = Column(Float)
    reorder_point = Column(Float)
    
    # Supplier information
    primary_supplier_id = Column(Integer, ForeignKey("inventory_suppliers.id"))
    supplier_part_number = Column(String(100))
    
    # Storage
    storage_location_id = Column(Integer, ForeignKey("storage_locations.id"))
    storage_requirements = Column(Text)
    
    # Metadata
    barcode = Column(String(100), unique=True, index=True)
    manufacturer = Column(String(200))
    model_number = Column(String(100))
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    supplier = relationship("InventorySupplier", back_populates="items")
    storage_location = relationship("StorageLocation", back_populates="items")
    movements = relationship("StockMovement", back_populates="item")


class StockMovement(Base):
    """
    Stock movements for inventory tracking.
    """
    __tablename__ = "stock_movements"

    id = Column(Integer, primary_key=True, index=True)
    item_id = Column(Integer, ForeignKey("inventory_items.id"), nullable=False, index=True)
    movement_type = Column(SQLEnum(MovementType), nullable=False, index=True)
    
    # Movement details
    quantity = Column(Float, nullable=False)
    unit_cost = Column(Float)
    total_cost = Column(Float)
    
    # Source and destination
    from_location_id = Column(Integer, ForeignKey("storage_locations.id"))
    to_location_id = Column(Integer, ForeignKey("storage_locations.id"))
    
    # Reference information
    reference_number = Column(String(100), index=True)
    reference_type = Column(String(50))  # PO, Invoice, etc.
    
    # Personnel
    performed_by = Column(String(50), ForeignKey("employees.id"))
    
    # Notes and reason
    reason = Column(String(200))
    notes = Column(Text)
    
    # Timestamps
    movement_date = Column(DateTime, nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    item = relationship("InventoryItem", back_populates="movements")
    from_location = relationship("StorageLocation", foreign_keys=[from_location_id])
    to_location = relationship("StorageLocation", foreign_keys=[to_location_id])
    employee = relationship("Employee")


class InventoryCategory(Base):
    """
    Inventory categories for organization.
    """
    __tablename__ = "inventory_categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    description = Column(Text)
    parent_id = Column(Integer, ForeignKey("inventory_categories.id"))
    
    # Configuration
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    parent = relationship("InventoryCategory", remote_side=[id])


class InventorySupplier(Base):
    """
    Suppliers for inventory items.
    """
    __tablename__ = "inventory_suppliers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    contact_person = Column(String(200))
    
    # Contact information
    email = Column(String(200))
    phone = Column(String(50))
    address = Column(Text)
    
    # Business information
    tax_id = Column(String(50))
    payment_terms = Column(String(100))
    
    # Status
    is_active = Column(Boolean, default=True)
    is_preferred = Column(Boolean, default=False)
    
    # Performance metrics
    rating = Column(Float)
    delivery_time_days = Column(Integer)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    items = relationship("InventoryItem", back_populates="supplier")


class StorageLocation(Base):
    """
    Storage locations for inventory items.
    """
    __tablename__ = "storage_locations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    code = Column(String(20), unique=True, nullable=False, index=True)
    description = Column(Text)
    
    # Location hierarchy
    parent_location_id = Column(Integer, ForeignKey("storage_locations.id"))
    location_type = Column(String(50))  # Building, Room, Shelf, etc.
    
    # Physical properties
    capacity = Column(Float)
    temperature_min = Column(Float)
    temperature_max = Column(Float)
    humidity_controlled = Column(Boolean, default=False)
    
    # Status
    is_active = Column(Boolean, default=True)
    is_restricted = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    parent_location = relationship("StorageLocation", remote_side=[id])
    items = relationship("InventoryItem", back_populates="storage_location")
