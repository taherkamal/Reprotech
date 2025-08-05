"""
Animal-related database models.

This module contains all models related to animal management including
animals, breeds, species, and internal numbering system.
"""

from datetime import datetime
from decimal import Decimal
from typing import Optional, List
from sqlalchemy import (
    Column, String, Integer, DateTime, Boolean, 
    ForeignKey, DECIMAL, Date, Text, Enum, Index,
    UniqueConstraint, CheckConstraint
)
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
import enum

from app.core.database import Base


class AnimalStatus(str, enum.Enum):
    """Animal status enumeration"""
    ACTIVE = "active"
    INACTIVE = "inactive"
    DECEASED = "deceased"
    SOLD = "sold"
    TRANSFERRED = "transferred"


class Sex(str, enum.Enum):
    """Animal sex enumeration"""
    MALE = "male"
    FEMALE = "female"


class ReproductiveStatus(str, enum.Enum):
    """Reproductive status for females"""
    OPEN = "open"
    PREGNANT = "pregnant"
    LACTATING = "lactating"
    DRY = "dry"
    HEIFER = "heifer"
    UNKNOWN = "unknown"


class Species(Base):
    """Species model"""
    __tablename__ = "species"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    scientific_name = Column(String(200))
    code = Column(String(10), unique=True, nullable=False)  # e.g., BOV, CAM, EQU
    
    # Relationships
    breeds = relationship("Breed", back_populates="species")
    animals = relationship("Animal", back_populates="species")
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Breed(Base):
    """Breed model"""
    __tablename__ = "breeds"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    code = Column(String(20))
    species_id = Column(Integer, ForeignKey("species.id"), nullable=False)
    description = Column(Text)
    
    # Relationships
    species = relationship("Species", back_populates="breeds")
    animals = relationship("Animal", back_populates="breed")
    
    # Constraints
    __table_args__ = (
        UniqueConstraint('name', 'species_id', name='uq_breed_name_species'),
    )
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Animal(Base):
    """Main animal model"""
    __tablename__ = "animals"
    
    id = Column(Integer, primary_key=True, index=True)  # Changed from UUID to Integer
    
    # Basic Information
    name = Column(String(200))
    tag_number = Column(String(100), index=True)  # External visible tag
    electronic_id = Column(String(100), unique=True, nullable=True)  # RFID/Microchip
    
    # Demographics
    species_id = Column(Integer, ForeignKey("species.id"), nullable=False)
    breed_id = Column(Integer, ForeignKey("breeds.id"), nullable=False)
    sex = Column(Enum(Sex), nullable=False)
    birth_date = Column(Date)
    birth_weight = Column(DECIMAL(10, 2))  # in kg
    
    # Parentage
    sire_id = Column(Integer, ForeignKey("animals.id"))  # Changed from UUID to Integer
    dam_id = Column(Integer, ForeignKey("animals.id"))   # Changed from UUID to Integer
    
    # Status
    status = Column(Enum(AnimalStatus), default=AnimalStatus.ACTIVE, nullable=False)
    reproductive_status = Column(Enum(ReproductiveStatus))
    
    # Location and ownership
    location = Column(String(200))
    customer_id = Column(UUID(as_uuid=True), ForeignKey("customers.id"))  # Fixed: UUID to match customers.id
    
    # Additional Information
    color_marking = Column(String(200))
    notes = Column(Text)
    
    # Import/Export
    import_date = Column(Date)
    import_source = Column(String(200))
    export_date = Column(Date)
    export_destination = Column(String(200))
    
    # Relationships
    species = relationship("Species", back_populates="animals")
    breed = relationship("Breed", back_populates="animals")
    sire = relationship("Animal", foreign_keys=[sire_id], remote_side=[id])
    dam = relationship("Animal", foreign_keys=[dam_id], remote_side=[id])
    internal_numbers = relationship("InternalNumber", back_populates="animal")  # Re-enabled
    customer = relationship("Customer", back_populates="animals")
    
    # Finance relationships
    # Temporarily disabled finance relationship
    # invoice_lines = relationship("InvoiceLine", back_populates="animal")
    
    # Temporarily disabled laboratory relationships (models not imported)
    # lab_results = relationship("LabResult", back_populates="animal")
    
    # Temporarily disabled biobank relationships (models not imported)
    # biobank_samples = relationship("BiobankSample", back_populates="animal")
    
    # Temporarily disabled reproduction relationships (models not imported)
    # repro_events = relationship("ReproEvent", back_populates="animal")
    # ai_suggestions = relationship("AISuggestion", back_populates="animal")
    # active_workflows = relationship("ActiveWorkflow", back_populates="animal")
    # injections = relationship("DailyInjection", back_populates="animal")
    # next_day_exams = relationship("NextDayExam", back_populates="animal")
    # ultrasound_summaries = relationship("UltrasoundSummary", back_populates="animal")
    # scheduled_events = relationship("ScheduledEvent", back_populates="animal")
    
    # Indexes
    __table_args__ = (
        Index('idx_animal_species_breed', 'species_id', 'breed_id'),
        Index('idx_animal_status', 'status'),
        CheckConstraint('sire_id != id', name='check_sire_not_self'),
        CheckConstraint('dam_id != id', name='check_dam_not_self'),
    )
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    @property
    def age_days(self) -> Optional[int]:
        """Calculate age in days"""
        if self.birth_date:
            return (datetime.now().date() - self.birth_date).days
        return None
    
    @property
    def primary_internal_number(self) -> Optional[str]:
        """Get the primary internal number"""
        primary = next((n for n in self.internal_numbers if n.is_primary), None)
        return primary.number if primary else None


class InternalNumberType(str, enum.Enum):
    """Types of internal numbers"""
    HERD = "herd"
    REGISTRY = "registry"
    LABORATORY = "laboratory"
    CUSTOM = "custom"


class InternalNumber(Base):
    """Internal numbering system for animals"""
    __tablename__ = "internal_numbers"
    
    id = Column(Integer, primary_key=True, index=True)
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=True)  # Changed from UUID to Integer
    number = Column(String(100), nullable=False, index=True)
    number_type = Column(Enum(InternalNumberType), default=InternalNumberType.HERD)
    branch_id = Column(Integer, ForeignKey("branches.id"))
    is_primary = Column(Boolean, default=False)
    assigned_date = Column(DateTime, default=datetime.utcnow)
    notes = Column(Text)
    
    # Relationships
    animal = relationship("Animal", back_populates="internal_numbers")  # Re-enabled
    branch = relationship("Branch", back_populates="internal_numbers")
    
    # Constraints
    __table_args__ = (
        UniqueConstraint('number', 'branch_id', name='uq_internal_number_branch'),
    )
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Branch(Base):
    """Branch/Location model for internal numbering"""
    __tablename__ = "branches"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    code = Column(String(20), unique=True, nullable=False)
    description = Column(Text)
    is_active = Column(Boolean, default=True)
    
    # Relationships
    internal_numbers = relationship("InternalNumber", back_populates="branch")
    customers = relationship("Customer", back_populates="branch")
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow) 
