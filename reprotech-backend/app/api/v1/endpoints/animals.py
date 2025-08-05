"""
Animal-related API endpoints.
"""

from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.animal import (
    Animal, AnimalCreate, AnimalUpdate, AnimalSummary, AnimalSearchParams,
    Species, SpeciesCreate, SpeciesUpdate,
    Breed, BreedCreate, BreedUpdate,
    Branch, BranchCreate, BranchUpdate,
    PaginatedResponse, AnimalStatistics
)
from app.services.animal_service import animal_service

router = APIRouter()


# Species endpoints
@router.post("/species", response_model=Species)
async def create_species(
    species_data: SpeciesCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new species"""
    return await animal_service.create_species(db, species_data)


@router.get("/species", response_model=List[Species])
async def list_species(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: AsyncSession = Depends(get_db)
):
    """List all species"""
    return await animal_service.list_species(db, skip, limit)


@router.get("/species/{species_id}", response_model=Species)
async def get_species(
    species_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get species by ID"""
    species = await animal_service.get_species(db, species_id)
    if not species:
        raise HTTPException(status_code=404, detail="Species not found")
    return species


@router.put("/species/{species_id}", response_model=Species)
async def update_species(
    species_id: int,
    species_data: SpeciesUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update species"""
    species = await animal_service.update_species(db, species_id, species_data)
    if not species:
        raise HTTPException(status_code=404, detail="Species not found")
    return species


# Breed endpoints
@router.post("/breeds", response_model=Breed)
async def create_breed(
    breed_data: BreedCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new breed"""
    return await animal_service.create_breed(db, breed_data)


@router.get("/breeds", response_model=List[Breed])
async def list_breeds(
    species_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: AsyncSession = Depends(get_db)
):
    """List breeds, optionally filtered by species"""
    return await animal_service.list_breeds(db, species_id, skip, limit)


@router.get("/breeds/{breed_id}", response_model=Breed)
async def get_breed(
    breed_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get breed by ID"""
    breed = await animal_service.get_breed(db, breed_id)
    if not breed:
        raise HTTPException(status_code=404, detail="Breed not found")
    return breed


# Branch endpoints  
@router.post("/branches", response_model=Branch)
async def create_branch(
    branch_data: BranchCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new branch"""
    return await animal_service.create_branch(db, branch_data)


@router.get("/branches", response_model=List[Branch])
async def list_branches(
    is_active: Optional[bool] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: AsyncSession = Depends(get_db)
):
    """List branches"""
    return await animal_service.list_branches(db, is_active, skip, limit)


@router.get("/branches/{branch_id}", response_model=Branch)
async def get_branch(
    branch_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get branch by ID"""
    branch = await animal_service.get_branch(db, branch_id)
    if not branch:
        raise HTTPException(status_code=404, detail="Branch not found")
    return branch


# Animal endpoints
@router.post("/", response_model=Animal)
async def create_animal(
    animal_data: AnimalCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new animal"""
    return await animal_service.create_animal(db, animal_data)


@router.get("/", response_model=PaginatedResponse)
async def search_animals(
    # Search parameters
    query: Optional[str] = Query(None, description="Search in name, tag, electronic ID"),
    species_id: Optional[int] = Query(None),
    breed_id: Optional[int] = Query(None),
    sex: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    customer_id: Optional[UUID] = Query(None),
    location: Optional[str] = Query(None),
    min_age_days: Optional[int] = Query(None, ge=0),
    max_age_days: Optional[int] = Query(None, ge=0),
    # Pagination
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    """Search animals with filters"""
    params = AnimalSearchParams(
        query=query,
        species_id=species_id,
        breed_id=breed_id,
        sex=sex,
        status=status,
        customer_id=customer_id,
        location=location,
        min_age_days=min_age_days,
        max_age_days=max_age_days
    )
    
    skip = (page - 1) * page_size
    result = await animal_service.search_animals(db, params, skip, page_size)
    
    # Convert to PaginatedResponse
    return PaginatedResponse(**result)


@router.get("/statistics", response_model=AnimalStatistics)
async def get_animal_statistics(
    db: AsyncSession = Depends(get_db)
):
    """Get comprehensive animal statistics including distributions, trends, and summary metrics"""
    try:
        statistics = await animal_service.get_animal_statistics(db)
        return statistics
    except Exception as e:
        raise HTTPException(
            status_code=500, 
            detail=f"Error generating animal statistics: {str(e)}"
        )


@router.get("/{animal_id}", response_model=Animal)
async def get_animal(
    animal_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Get animal by ID"""
    animal = await animal_service.get_animal(db, animal_id)
    if not animal:
        raise HTTPException(status_code=404, detail="Animal not found")
    return animal


@router.put("/{animal_id}", response_model=Animal)
async def update_animal(
    animal_id: UUID,
    animal_data: AnimalUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update animal"""
    animal = await animal_service.update_animal(db, animal_id, animal_data)
    if not animal:
        raise HTTPException(status_code=404, detail="Animal not found")
    return animal


@router.delete("/{animal_id}")
async def delete_animal(
    animal_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Delete animal (soft delete)"""
    success = await animal_service.delete_animal(db, animal_id)
    if not success:
        raise HTTPException(status_code=404, detail="Animal not found")
    return {"message": "Animal deleted successfully"} 
