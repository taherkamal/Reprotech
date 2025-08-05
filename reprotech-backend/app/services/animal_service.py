"""
Animal service for handling business logic.
"""

from typing import List, Optional, Dict, Any
from uuid import UUID
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_
from sqlalchemy.orm import selectinload

from app.models import (
    Animal, Species, Breed, InternalNumber, Branch,
    AnimalStatus, Sex
)
from app.schemas.animal import (
    AnimalCreate, AnimalUpdate, AnimalSearchParams,
    SpeciesCreate, SpeciesUpdate,
    BreedCreate, BreedUpdate,
    BranchCreate, BranchUpdate,
    InternalNumberCreate, InternalNumberUpdate,
    AnimalStatistics, SpeciesDistribution, StatusDistribution, 
    AgeGroup, ReproductiveRole, TrendData
)


class AnimalService:
    """Service for animal-related operations"""
    
    # Species operations
    async def create_species(
        self, 
        db: AsyncSession, 
        species_data: SpeciesCreate
    ) -> Species:
        """Create a new species"""
        species = Species(**species_data.model_dump())
        db.add(species)
        await db.commit()
        await db.refresh(species)
        return species
    
    async def get_species(
        self, 
        db: AsyncSession, 
        species_id: int
    ) -> Optional[Species]:
        """Get species by ID"""
        result = await db.execute(
            select(Species).where(Species.id == species_id)
        )
        return result.scalar_one_or_none()
    
    async def list_species(
        self, 
        db: AsyncSession,
        skip: int = 0,
        limit: int = 100
    ) -> List[Species]:
        """List all species"""
        result = await db.execute(
            select(Species)
            .order_by(Species.name)
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()
    
    async def update_species(
        self,
        db: AsyncSession,
        species_id: int,
        species_data: SpeciesUpdate
    ) -> Optional[Species]:
        """Update species"""
        species = await self.get_species(db, species_id)
        if not species:
            return None
        
        update_data = species_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(species, field, value)
        
        species.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(species)
        return species
    
    # Breed operations
    async def create_breed(
        self,
        db: AsyncSession,
        breed_data: BreedCreate
    ) -> Breed:
        """Create a new breed"""
        breed = Breed(**breed_data.model_dump())
        db.add(breed)
        await db.commit()
        await db.refresh(breed)
        return breed
    
    async def get_breed(
        self,
        db: AsyncSession,
        breed_id: int
    ) -> Optional[Breed]:
        """Get breed by ID"""
        result = await db.execute(
            select(Breed)
            .options(selectinload(Breed.species))
            .where(Breed.id == breed_id)
        )
        return result.scalar_one_or_none()
    
    async def list_breeds(
        self,
        db: AsyncSession,
        species_id: Optional[int] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Breed]:
        """List breeds, optionally filtered by species"""
        query = select(Breed).options(selectinload(Breed.species))
        
        if species_id:
            query = query.where(Breed.species_id == species_id)
        
        result = await db.execute(
            query.order_by(Breed.name).offset(skip).limit(limit)
        )
        return result.scalars().all()
    
    # Branch operations
    async def create_branch(
        self,
        db: AsyncSession,
        branch_data: BranchCreate
    ) -> Branch:
        """Create a new branch"""
        branch = Branch(**branch_data.model_dump())
        db.add(branch)
        await db.commit()
        await db.refresh(branch)
        return branch
    
    async def get_branch(
        self,
        db: AsyncSession,
        branch_id: int
    ) -> Optional[Branch]:
        """Get branch by ID"""
        result = await db.execute(
            select(Branch).where(Branch.id == branch_id)
        )
        return result.scalar_one_or_none()
    
    async def list_branches(
        self,
        db: AsyncSession,
        is_active: Optional[bool] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Branch]:
        """List branches"""
        query = select(Branch)
        
        if is_active is not None:
            query = query.where(Branch.is_active == is_active)
        
        result = await db.execute(
            query.order_by(Branch.name).offset(skip).limit(limit)
        )
        return result.scalars().all()
    
    # Animal operations
    async def create_animal(
        self,
        db: AsyncSession,
        animal_data: AnimalCreate
    ) -> Animal:
        """Create new animal with auto-generated internal number"""
        # Create the animal
        animal = Animal(**animal_data.model_dump())
        db.add(animal)
        await db.flush()  # Get the animal ID
        
        # Auto-generate internal number
        internal_number = await self._generate_internal_number(db, animal.id)
        
        await db.commit()
        await db.refresh(animal)
        return animal
    
    async def _generate_internal_number(self, db: AsyncSession, animal_id: int) -> InternalNumber:
        """Generate a unique internal number for an animal"""
        from datetime import datetime
        
        # Get current year
        current_year = datetime.now().year
        
        # Find the next available number for this year
        result = await db.execute(
            select(func.max(InternalNumber.number))
            .where(InternalNumber.number.like(f"RT-{current_year}-%"))
        )
        max_number = result.scalar()
        
        if max_number:
            # Extract the numeric part and increment
            try:
                numeric_part = int(max_number.split('-')[-1])
                next_number = numeric_part + 1
            except (ValueError, IndexError):
                next_number = 1
        else:
            next_number = 1
        
        # Format: RT-YYYY-NNNNNN (e.g., RT-2025-000001)
        formatted_number = f"RT-{current_year}-{next_number:06d}"
        
        # Create the internal number
        internal_number = InternalNumber(
            animal_id=animal_id,
            number=formatted_number,
            number_type=InternalNumberType.HERD,
            is_primary=True,  # Auto-generated numbers are always primary
            assigned_date=datetime.utcnow()
        )
        
        db.add(internal_number)
        return internal_number
    
    async def get_animal(
        self,
        db: AsyncSession,
        animal_id: int
    ) -> Optional[Animal]:
        """Get animal by ID"""
        result = await db.execute(
            select(Animal).where(Animal.id == animal_id)
        )
        return result.scalar_one_or_none()
    
    async def search_animals(
        self,
        db: AsyncSession,
        params: AnimalSearchParams,
        skip: int = 0,
        limit: int = 100
    ) -> Dict[str, Any]:
        """Search animals with filters"""
        query = select(Animal).options(
            selectinload(Animal.species),
            selectinload(Animal.breed),
            selectinload(Animal.internal_numbers).selectinload(InternalNumber.branch)  # Re-enabled
        )
        
        # Apply filters
        filters = []
        
        if params.query:
            # Search in name, tag_number, electronic_id, and internal numbers
            search_filter = or_(
                Animal.name.ilike(f"%{params.query}%"),
                Animal.tag_number.ilike(f"%{params.query}%"),
                Animal.electronic_id.ilike(f"%{params.query}%")
            )
            filters.append(search_filter)
        
        if params.species_id:
            filters.append(Animal.species_id == params.species_id)
        
        if params.breed_id:
            filters.append(Animal.breed_id == params.breed_id)
        
        if params.sex:
            filters.append(Animal.sex == params.sex)
        
        if params.status:
            filters.append(Animal.status == params.status)
        
        if params.customer_id:
            filters.append(Animal.customer_id == params.customer_id)
        
        if params.location:
            filters.append(Animal.location.ilike(f"%{params.location}%"))
        
        # Age filters
        if params.min_age_days is not None or params.max_age_days is not None:
            today = datetime.now().date()
            if params.min_age_days is not None:
                max_birth_date = today - timedelta(days=params.min_age_days)
                filters.append(Animal.birth_date <= max_birth_date)
            if params.max_age_days is not None:
                min_birth_date = today - timedelta(days=params.max_age_days)
                filters.append(Animal.birth_date >= min_birth_date)
        
        if filters:
            query = query.where(and_(*filters))
        
        # Count total
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await db.execute(count_query)
        total = total_result.scalar()
        
        # Get paginated results
        result = await db.execute(
            query
            .order_by(Animal.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        animals = result.scalars().all()
        
        # Convert animals to serializable format
        items = []
        for animal in animals:
            # Get primary internal number
            primary_number = None
            for num in animal.internal_numbers:
                if num.is_primary:
                    primary_number = num.number
                    break
            
            animal_dict = {
                "id": animal.id,  # Changed from str(animal.id) to animal.id
                "name": animal.name,
                "tag_number": animal.tag_number,
                "electronic_id": animal.electronic_id,
                "species_id": animal.species_id,
                "breed_id": animal.breed_id,
                "sex": animal.sex.value if animal.sex else None,
                "birth_date": animal.birth_date.isoformat() if animal.birth_date else None,
                "birth_weight": float(animal.birth_weight) if animal.birth_weight else None,
                "sire_id": animal.sire_id,  # Changed from str(animal.sire_id) to animal.sire_id
                "dam_id": animal.dam_id,    # Changed from str(animal.dam_id) to animal.dam_id
                "status": animal.status.value if animal.status else None,
                "reproductive_status": animal.reproductive_status.value if animal.reproductive_status else None,
                "location": animal.location,
                "customer_id": animal.customer_id,  # Changed from str(animal.customer_id) to animal.customer_id
                "color_marking": animal.color_marking,
                "notes": animal.notes,
                "import_date": animal.import_date.isoformat() if animal.import_date else None,
                "import_source": animal.import_source,
                "export_date": animal.export_date.isoformat() if animal.export_date else None,
                "export_destination": animal.export_destination,
                "created_at": animal.created_at.isoformat(),
                "updated_at": animal.updated_at.isoformat(),
                "species": {
                    "id": animal.species.id,
                    "name": animal.species.name,
                    "scientific_name": animal.species.scientific_name,
                    "code": animal.species.code,
                    "created_at": animal.species.created_at.isoformat(),
                    "updated_at": animal.species.updated_at.isoformat()
                } if animal.species else None,
                "breed": {
                    "id": animal.breed.id,
                    "name": animal.breed.name,
                    "code": animal.breed.code,
                    "description": animal.breed.description,
                    "species_id": animal.breed.species_id,
                    "created_at": animal.breed.created_at.isoformat(),
                    "updated_at": animal.breed.updated_at.isoformat()
                } if animal.breed else None,
                "internal_numbers": [
                    {
                        "id": num.id,
                        "number": num.number,
                        "number_type": num.number_type.value if num.number_type else None,
                        "is_primary": num.is_primary,
                        "assigned_date": num.assigned_date.isoformat() if num.assigned_date else None,
                        "notes": num.notes,
                        "created_at": num.created_at.isoformat(),
                        "updated_at": num.updated_at.isoformat(),
                        "branch": {
                            "id": num.branch.id,
                            "name": num.branch.name,
                            "code": num.branch.code,
                            "description": num.branch.description,
                            "is_active": num.branch.is_active,
                            "created_at": num.branch.created_at.isoformat(),
                            "updated_at": num.branch.updated_at.isoformat()
                        } if num.branch else None
                    }
                    for num in animal.internal_numbers
                ],
                "age_days": (datetime.now().date() - animal.birth_date).days if animal.birth_date else None,
                "primary_internal_number": primary_number
            }
            
            items.append(animal_dict)
        
        return {
            "items": items,
            "total": total,
            "page": skip // limit + 1,
            "page_size": limit,
            "total_pages": (total + limit - 1) // limit
        }
    
    async def update_animal(
        self,
        db: AsyncSession,
        animal_id: int,
        animal_data: AnimalUpdate
    ) -> Optional[Animal]:
        """Update animal"""
        animal = await self.get_animal(db, animal_id)
        if not animal:
            return None
        
        update_data = animal_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(animal, field, value)
        
        animal.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(animal)
        return animal
    
    async def delete_animal(
        self,
        db: AsyncSession,
        animal_id: int
    ) -> bool:
        """Delete animal (soft delete by changing status)"""
        animal = await self.get_animal(db, animal_id)
        if not animal:
            return False
        
        animal.status = AnimalStatus.INACTIVE
        animal.updated_at = datetime.utcnow()
        await db.commit()
        return True
    
    # Internal Number operations
    async def add_internal_number(
        self,
        db: AsyncSession,
        number_data: InternalNumberCreate
    ) -> InternalNumber:
        """Add internal number to animal"""
        # Check if this should be primary
        existing_numbers = await db.execute(
            select(func.count(InternalNumber.id))
            .where(InternalNumber.animal_id == number_data.animal_id)
        )
        count = existing_numbers.scalar()
        
        internal_number = InternalNumber(
            **number_data.model_dump(),
            is_primary=(count == 0)  # First number is primary
        )
        db.add(internal_number)
        await db.commit()
        await db.refresh(internal_number)
        return internal_number
    
    async def update_internal_number(
        self,
        db: AsyncSession,
        number_id: int,
        number_data: InternalNumberUpdate
    ) -> Optional[InternalNumber]:
        """Update internal number"""
        result = await db.execute(
            select(InternalNumber).where(InternalNumber.id == number_id)
        )
        internal_number = result.scalar_one_or_none()
        
        if not internal_number:
            return None
        
        update_data = number_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(internal_number, field, value)
        
        internal_number.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(internal_number)
        return internal_number
    
    async def list_internal_numbers(
        self,
        db: AsyncSession,
        branch_id: Optional[int] = None,
        skip: int = 0,
        limit: int = 100
    ) -> Dict[str, Any]:
        """List internal numbers with pagination"""
        query = select(InternalNumber).options(
            selectinload(InternalNumber.branch),
            selectinload(InternalNumber.animal).selectinload(Animal.species),
            selectinload(InternalNumber.animal).selectinload(Animal.breed),
            selectinload(InternalNumber.animal).selectinload(Animal.internal_numbers)
        )
        
        if branch_id:
            query = query.where(InternalNumber.branch_id == branch_id)
        
        # Count total
        count_query = select(func.count()).select_from(InternalNumber)
        if branch_id:
            count_query = count_query.where(InternalNumber.branch_id == branch_id)
        total_result = await db.execute(count_query)
        total = total_result.scalar()
        
        # Get paginated results
        result = await db.execute(
            query
            .order_by(InternalNumber.assigned_date.desc())
            .offset(skip)
            .limit(limit)
        )
        numbers = result.scalars().all()
        
        # Convert to response format with animal summaries
        items = []
        for number in numbers:
            item_dict = {
                "id": number.id,
                "animal_id": str(number.animal_id),
                "number": number.number,
                "number_type": number.number_type.value,
                "branch_id": number.branch_id,
                "is_primary": number.is_primary,
                "assigned_date": number.assigned_date.isoformat(),
                "notes": number.notes,
                "created_at": number.created_at.isoformat(),
                "updated_at": number.updated_at.isoformat(),
                "branch": None,
                "animal": None
            }
            
            if number.branch:
                item_dict["branch"] = {
                    "id": number.branch.id,
                    "name": number.branch.name,
                    "code": number.branch.code,
                    "description": number.branch.description,
                    "is_active": number.branch.is_active,
                    "created_at": number.branch.created_at.isoformat(),
                    "updated_at": number.branch.updated_at.isoformat()
                }
            
            if number.animal:
                # Get primary internal number
                primary_number = None
                for int_num in number.animal.internal_numbers:
                    if int_num.is_primary:
                        primary_number = int_num.number
                        break
                
                item_dict["animal"] = {
                    "id": str(number.animal.id),
                    "name": number.animal.name,
                    "tag_number": number.animal.tag_number,
                    "species_name": number.animal.species.name if number.animal.species else None,
                    "breed_name": number.animal.breed.name if number.animal.breed else None,
                    "sex": number.animal.sex.value,
                    "status": number.animal.status.value,
                    "primary_internal_number": primary_number
                }
            
            items.append(item_dict)
        
        return {
            "items": items,
            "total": total,
            "page": skip // limit + 1,
            "page_size": limit,
            "total_pages": (total + limit - 1) // limit
        }

    async def get_animal_statistics(self, db: AsyncSession) -> AnimalStatistics:
        """Get comprehensive animal statistics"""
        from datetime import datetime, timedelta
        from calendar import monthrange
        
        # Total counts
        total_query = select(func.count(Animal.id))
        total_result = await db.execute(total_query)
        total_animals = total_result.scalar() or 0
        
        # Active/Inactive counts
        active_query = select(func.count(Animal.id)).where(Animal.status == AnimalStatus.ACTIVE)
        active_result = await db.execute(active_query)
        active_animals = active_result.scalar() or 0
        inactive_animals = total_animals - active_animals
        
        # Species distribution
        species_query = select(
            Species.name,
            Species.code,
            func.count(Animal.id).label('count')
        ).select_from(Animal).join(Species).group_by(Species.id, Species.name, Species.code)
        
        species_result = await db.execute(species_query)
        species_data = species_result.all()
        
        by_species = []
        for species_name, species_code, count in species_data:
            percentage = (count / total_animals * 100) if total_animals > 0 else 0
            by_species.append(SpeciesDistribution(
                species_name=species_name,
                species_code=species_code,
                count=count,
                percentage=round(percentage, 1)
            ))
        
        # Status distribution
        status_query = select(
            Animal.status,
            func.count(Animal.id).label('count')
        ).group_by(Animal.status)
        
        status_result = await db.execute(status_query)
        status_data = status_result.all()
        
        by_status = []
        for status, count in status_data:
            percentage = (count / total_animals * 100) if total_animals > 0 else 0
            by_status.append(StatusDistribution(
                status=status.value if status else "Unknown",
                count=count,
                percentage=round(percentage, 1)
            ))
        
        # Age groups calculation
        now = datetime.now()
        today = now.date()
        age_groups = []
        
        # Define age ranges in days
        age_ranges = [
            ("0-6 months", 0, 183),
            ("6-12 months", 184, 365),
            ("1-2 years", 366, 730),
            ("2-5 years", 731, 1825),
            ("5+ years", 1826, 36500)  # Max 100 years
        ]
        
        for age_range, min_days, max_days in age_ranges:
            min_birth_date = today - timedelta(days=max_days)
            max_birth_date = today - timedelta(days=min_days)
            
            age_query = select(func.count(Animal.id)).where(
                and_(
                    Animal.birth_date >= min_birth_date,
                    Animal.birth_date <= max_birth_date
                )
            )
            age_result = await db.execute(age_query)
            count = age_result.scalar() or 0
            percentage = (count / total_animals * 100) if total_animals > 0 else 0
            
            age_groups.append(AgeGroup(
                age_range=age_range,
                count=count,
                percentage=round(percentage, 1)
            ))
        
        # Reproductive roles (based on reproductive_status)
        roles_query = select(
            Animal.reproductive_status,
            func.count(Animal.id).label('count')
        ).group_by(Animal.reproductive_status)
        
        roles_result = await db.execute(roles_query)
        roles_data = roles_result.all()
        
        active_roles = []
        for status, count in roles_data:
            percentage = (count / total_animals * 100) if total_animals > 0 else 0
            role_name = status.value if status else "Not Specified"
            active_roles.append(ReproductiveRole(
                role=role_name,
                count=count,
                percentage=round(percentage, 1)
            ))
        
        # Trends (last 12 months)
        trends = []
        for i in range(12):
            now = datetime.now()
            # Calculate month and year for i months ago
            year = now.year
            month = now.month - i
            while month <= 0:
                month += 12
                year -= 1
            
            month_start = datetime(year, month, 1)
            # Get last day of the month
            last_day = monthrange(year, month)[1]
            month_end = datetime(year, month, last_day, 23, 59, 59)
            
            # Animals created in this month
            month_query = select(func.count(Animal.id)).where(
                and_(
                    Animal.created_at >= month_start,
                    Animal.created_at <= month_end
                )
            )
            month_result = await db.execute(month_query)
            new_registrations = month_result.scalar() or 0
            
            # Active animals at end of month
            active_month_query = select(func.count(Animal.id)).where(
                and_(
                    Animal.created_at <= month_end,
                    Animal.status == AnimalStatus.ACTIVE
                )
            )
            active_month_result = await db.execute(active_month_query)
            active_count = active_month_result.scalar() or 0
            
            trends.append(TrendData(
                period=month_start.strftime("%Y-%m"),
                count=active_count,
                new_registrations=new_registrations,
                active_animals=active_count
            ))
        
        # Reverse to show oldest to newest
        trends.reverse()
        
        # Calculate summary metrics
        # Average age in months
        birth_dates_query = select(Animal.birth_date).where(Animal.birth_date.is_not(None))
        birth_dates_result = await db.execute(birth_dates_query)
        birth_dates = [row[0] for row in birth_dates_result.all()]
        
        average_age_months = None
        if birth_dates:
            total_age_days = sum((today - birth_date).days for birth_date in birth_dates)
            average_age_months = round(total_age_days / len(birth_dates) / 30.44, 1)  # Average days per month
        
        # Male/Female ratio
        male_query = select(func.count(Animal.id)).where(Animal.sex == Sex.MALE)
        female_query = select(func.count(Animal.id)).where(Animal.sex == Sex.FEMALE)
        
        male_result = await db.execute(male_query)
        female_result = await db.execute(female_query)
        
        male_count = male_result.scalar() or 0
        female_count = female_result.scalar() or 0
        
        male_female_ratio = None
        if female_count > 0:
            ratio = male_count / female_count
            male_female_ratio = f"{ratio:.1f}:1"
        
        # Most common species and breed
        most_common_species = None
        most_common_breed = None
        
        if by_species:
            most_common_species = max(by_species, key=lambda x: x.count).species_name
        
        # Most common breed
        breed_query = select(
            Breed.name,
            func.count(Animal.id).label('count')
        ).select_from(Animal).join(Breed).group_by(Breed.id, Breed.name).order_by(func.count(Animal.id).desc()).limit(1)
        
        breed_result = await db.execute(breed_query)
        breed_data = breed_result.first()
        if breed_data:
            most_common_breed = breed_data[0]
        
        return AnimalStatistics(
            total_animals=total_animals,
            active_animals=active_animals,
            inactive_animals=inactive_animals,
            by_species=by_species,
            by_status=by_status,
            age_groups=age_groups,
            active_roles=active_roles,
            trends=trends,
            average_age_months=average_age_months,
            male_female_ratio=male_female_ratio,
            most_common_species=most_common_species,
            most_common_breed=most_common_breed
        )


# Create service instance
animal_service = AnimalService()


# Import fix
from datetime import timedelta 
