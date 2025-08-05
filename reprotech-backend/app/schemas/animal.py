"""
Pydantic schemas for animal-related endpoints.
"""

from __future__ import annotations

from datetime import datetime, date
from decimal import Decimal
from typing import Optional, List, Any
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict, field_validator, computed_field

from app.models.animal import AnimalStatus, Sex, ReproductiveStatus, InternalNumberType


# Base schemas
class SpeciesBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    scientific_name: Optional[str] = Field(None, max_length=200)
    code: str = Field(..., min_length=1, max_length=10)


class SpeciesCreate(SpeciesBase):
    pass


class SpeciesUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    scientific_name: Optional[str] = Field(None, max_length=200)
    code: Optional[str] = Field(None, min_length=1, max_length=10)


class Species(SpeciesBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


# Breed schemas
class BreedBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    code: Optional[str] = Field(None, max_length=20)
    species_id: int
    description: Optional[str] = None


class BreedCreate(BreedBase):
    pass


class BreedUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    code: Optional[str] = Field(None, max_length=20)
    species_id: Optional[int] = None
    description: Optional[str] = None


class Breed(BreedBase):
    id: int
    species: Species
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


# Branch schemas
class BranchBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    code: str = Field(..., min_length=1, max_length=20)
    description: Optional[str] = None
    is_active: bool = True


class BranchCreate(BranchBase):
    pass


class BranchUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    code: Optional[str] = Field(None, min_length=1, max_length=20)
    description: Optional[str] = None
    is_active: Optional[bool] = None


class Branch(BranchBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


# Internal Number schemas
class InternalNumberBase(BaseModel):
    number: str = Field(..., min_length=1, max_length=100)
    number_type: InternalNumberType = InternalNumberType.HERD
    branch_id: Optional[int] = None
    is_primary: bool = False
    notes: Optional[str] = None


class InternalNumberCreate(InternalNumberBase):
    animal_id: UUID


class InternalNumberUpdate(BaseModel):
    number: Optional[str] = Field(None, min_length=1, max_length=100)
    number_type: Optional[InternalNumberType] = None
    branch_id: Optional[int] = None
    is_primary: Optional[bool] = None
    notes: Optional[str] = None


class InternalNumber(InternalNumberBase):
    id: int
    animal_id: UUID
    assigned_date: datetime
    branch: Optional[Branch] = None
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


# Animal Summary (needed for InternalNumberWithAnimal)
class AnimalSummary(BaseModel):
    """Lightweight animal representation for lists"""
    id: UUID
    name: Optional[str]
    tag_number: Optional[str]
    species_name: str
    breed_name: str
    sex: Sex
    status: AnimalStatus
    primary_internal_number: Optional[str]
    
    model_config = ConfigDict(from_attributes=True)


class InternalNumberWithAnimal(InternalNumber):
    """Internal number with animal details for listing"""
    animal: Optional[AnimalSummary] = None
    
    model_config = ConfigDict(from_attributes=True)


# Animal schemas
class AnimalBase(BaseModel):
    name: Optional[str] = Field(None, max_length=200)
    tag_number: Optional[str] = Field(None, max_length=100)
    electronic_id: Optional[str] = Field(None, max_length=100)
    species_id: int
    breed_id: int
    sex: Sex
    birth_date: Optional[date] = None
    birth_weight: Optional[Decimal] = Field(None, ge=0)
    sire_id: Optional[UUID] = None
    dam_id: Optional[UUID] = None
    status: AnimalStatus = AnimalStatus.ACTIVE
    reproductive_status: Optional[ReproductiveStatus] = None
    location: Optional[str] = Field(None, max_length=200)
    customer_id: Optional[UUID] = None
    color_marking: Optional[str] = Field(None, max_length=200)
    notes: Optional[str] = None
    import_date: Optional[date] = None
    import_source: Optional[str] = Field(None, max_length=200)
    export_date: Optional[date] = None
    export_destination: Optional[str] = Field(None, max_length=200)
    
    @field_validator('reproductive_status')
    def validate_reproductive_status(cls, v, values):
        """Ensure reproductive status is only set for females"""
        if 'sex' in values.data and values.data['sex'] == Sex.MALE and v is not None:
            raise ValueError("Reproductive status can only be set for female animals")
        return v


class AnimalCreate(AnimalBase):
    # Optional internal numbers to create with the animal
    internal_numbers: Optional[List[InternalNumberBase]] = []


class AnimalUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=200)
    tag_number: Optional[str] = Field(None, max_length=100)
    electronic_id: Optional[str] = Field(None, max_length=100)
    species_id: Optional[int] = None
    breed_id: Optional[int] = None
    sex: Optional[Sex] = None
    birth_date: Optional[date] = None
    birth_weight: Optional[Decimal] = Field(None, ge=0)
    sire_id: Optional[UUID] = None
    dam_id: Optional[UUID] = None
    status: Optional[AnimalStatus] = None
    reproductive_status: Optional[ReproductiveStatus] = None
    location: Optional[str] = Field(None, max_length=200)
    customer_id: Optional[UUID] = None
    color_marking: Optional[str] = Field(None, max_length=200)
    notes: Optional[str] = None
    import_date: Optional[date] = None
    import_source: Optional[str] = Field(None, max_length=200)
    export_date: Optional[date] = None
    export_destination: Optional[str] = Field(None, max_length=200)


class Animal(AnimalBase):
    id: UUID
    species: Species
    breed: Breed
    internal_numbers: List[InternalNumber] = []
    created_at: datetime
    updated_at: datetime
    
    @computed_field
    @property
    def age_days(self) -> Optional[int]:
        if self.birth_date:
            return (datetime.now().date() - self.birth_date).days
        return None
    
    @computed_field
    @property
    def primary_internal_number(self) -> Optional[str]:
        primary = next((n for n in self.internal_numbers if n.is_primary), None)
        return primary.number if primary else None
    
    model_config = ConfigDict(from_attributes=True)


# Request/Response models
class AnimalSearchParams(BaseModel):
    """Parameters for searching animals"""
    query: Optional[str] = None
    species_id: Optional[int] = None
    breed_id: Optional[int] = None
    sex: Optional[Sex] = None
    status: Optional[AnimalStatus] = None
    customer_id: Optional[UUID] = None
    location: Optional[str] = None
    min_age_days: Optional[int] = None
    max_age_days: Optional[int] = None


class PaginatedResponse(BaseModel):
    """Generic paginated response"""
    items: List[Any]
    total: int
    page: int
    page_size: int
    total_pages: int
    
    model_config = ConfigDict(
        from_attributes=True,
        arbitrary_types_allowed=True
    )


# Statistics schemas
class SpeciesDistribution(BaseModel):
    """Species distribution statistics"""
    species_name: str
    species_code: str
    count: int
    percentage: float


class StatusDistribution(BaseModel):
    """Animal status distribution statistics"""
    status: str
    count: int
    percentage: float


class AgeGroup(BaseModel):
    """Age group statistics"""
    age_range: str  # e.g., "0-1 years", "1-3 years", etc.
    count: int
    percentage: float


class ReproductiveRole(BaseModel):
    """Reproductive role statistics"""
    role: str  # e.g., "Donor", "Recipient", "Breeding", etc.
    count: int
    percentage: float


class TrendData(BaseModel):
    """Trend statistics over time"""
    period: str  # e.g., "2024-01", "Q1 2024"
    count: int
    new_registrations: int
    active_animals: int


class AnimalStatistics(BaseModel):
    """Comprehensive animal statistics response"""
    total_animals: int
    active_animals: int
    inactive_animals: int
    
    # Distributions
    by_species: List[SpeciesDistribution]
    by_status: List[StatusDistribution]
    age_groups: List[AgeGroup]
    active_roles: List[ReproductiveRole]
    
    # Trends (last 12 months)
    trends: List[TrendData]
    
    # Summary metrics
    average_age_months: Optional[float] = None
    male_female_ratio: Optional[str] = None  # e.g., "1.2:1"
    most_common_species: Optional[str] = None
    most_common_breed: Optional[str] = None
    
    # Generated timestamp
    generated_at: datetime = Field(default_factory=datetime.now)
    
    model_config = ConfigDict(from_attributes=True)
