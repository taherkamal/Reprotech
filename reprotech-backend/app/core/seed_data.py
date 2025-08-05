"""
Database seed data for Reprotech.

This module contains initial seed data for development and testing.
"""

import logging
from datetime import datetime, date
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from passlib.context import CryptContext

from app.models.user import User
from app.models.animal import Animal, Species, Breed, InternalNumber, Branch, AnimalStatus, Sex, InternalNumberType
from app.models.customer import Customer, CustomerContact, CustomerType, CustomerStatus, ContactType

logger = logging.getLogger(__name__)

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    return pwd_context.hash(password)

async def seed_basic_data(db: AsyncSession):
    """Seed basic reference data required for the system."""
    
    # Check if data already exists by checking multiple tables
    user_result = await db.execute(select(User).limit(1))
    species_result = await db.execute(select(Species).limit(1))
    if user_result.scalar_one_or_none() or species_result.scalar_one_or_none():
        logger.info("Seed data already exists, skipping...")
        return
    
    logger.info("Seeding basic data...")
    
    try:
        # Create admin user
        admin_user = User(
            email="admin@reprotech.com",
            username="admin",
            full_name="System Administrator",
            hashed_password=hash_password("admin123"),
            is_active=True,
            is_superuser=True
        )
        db.add(admin_user)
        
        # Create test users
        test_users = [
            {
                "email": "dr.smith@reprotech.com",
                "username": "dr.smith",
                "full_name": "Dr. John Smith",
                "password": "vet123"
            },
            {
                "email": "lab@reprotech.com", 
                "username": "labtech",
                "full_name": "Lab Technician",
                "password": "labtech123"
            }
        ]
        
        for user_data in test_users:
            user = User(
                email=user_data["email"],
                username=user_data["username"],
                full_name=user_data["full_name"],
                hashed_password=hash_password(user_data["password"]),
                is_active=True,
                is_superuser=False
            )
            db.add(user)
        
        # Create branches
        branches = [
            {
                "name": "Main Farm",
                "code": "MAIN",
                "description": "Main breeding facility",
                "is_active": True
            },
            {
                "name": "Research Lab", 
                "code": "LAB",
                "description": "Research and laboratory",
                "is_active": True
            },
            {
                "name": "Quarantine Facility",
                "code": "QUAR",
                "description": "Quarantine and isolation",
                "is_active": True
            },
            {
                "name": "Export Center",
                "code": "EXP",
                "description": "Export preparation facility",
                "is_active": True
            }
        ]
        
        for branch_data in branches:
            branch = Branch(**branch_data)
            db.add(branch)
        
        # Create species
        species_data = [
            {"name": "Cattle", "code": "BOV", "scientific_name": "Bos taurus"},
            {"name": "Camel", "code": "CAM", "scientific_name": "Camelus dromedarius"},
            {"name": "Horse", "code": "EQU", "scientific_name": "Equus caballus"},
            {"name": "Sheep", "code": "OVI", "scientific_name": "Ovis aries"},
            {"name": "Goat", "code": "CAP", "scientific_name": "Capra hircus"}
        ]
        
        for species_info in species_data:
            species = Species(**species_info)
            db.add(species)
        
        await db.flush()  # Get IDs for species
        
        # Get species objects
        cattle_result = await db.execute(select(Species).where(Species.code == "BOV"))
        cattle = cattle_result.scalar_one()
        
        camel_result = await db.execute(select(Species).where(Species.code == "CAM"))
        camel = camel_result.scalar_one()
        
        horse_result = await db.execute(select(Species).where(Species.code == "EQU"))
        horse = horse_result.scalar_one()
        
        # Create breeds
        breeds_data = [
            # Cattle breeds
            {"name": "Holstein", "code": "HOL", "species_id": cattle.id, "description": "Holstein dairy cattle"},
            {"name": "Angus", "code": "ANG", "species_id": cattle.id, "description": "Aberdeen Angus beef cattle"},
            {"name": "Jersey", "code": "JER", "species_id": cattle.id, "description": "Jersey dairy cattle"},
            
            # Camel breeds
            {"name": "Dromedary", "code": "DRO", "species_id": camel.id, "description": "One-humped camel"},
            {"name": "Bactrian", "code": "BAC", "species_id": camel.id, "description": "Two-humped camel"},
            {"name": "Najdi", "code": "NAJ", "species_id": camel.id, "description": "Saudi Arabian camel breed"},
            
            # Horse breeds
            {"name": "Arabian", "code": "ARB", "species_id": horse.id, "description": "Arabian horse"},
            {"name": "Thoroughbred", "code": "THO", "species_id": horse.id, "description": "Thoroughbred racing horse"}
        ]
        
        for breed_data in breeds_data:
            breed = Breed(**breed_data)
            db.add(breed)
        
        await db.flush()  # Get IDs for breeds
        
        # Create customers
        customers_data = [
            {
                "customer_code": "IND-2025-0001",
                "name": "Dr. Ahmed Al-Rashid",
                "type": CustomerType.INDIVIDUAL,
                "status": CustomerStatus.ACTIVE,
                "email": "ahmed.alrashid@email.sa",
                "phone": "+966-11-401-1001",
                "mobile": "+966-50-501-2001",
                "address_line1": "King Fahd Road 123",
                "city": "Riyadh",
                "state_province": "Riyadh",
                "postal_code": "11564",
                "country": "Saudi Arabia",
                "created_by": "admin@reprotech.com"
            },
            {
                "customer_code": "COM-2025-0001", 
                "name": "Al-Rajhi Farms",
                "type": CustomerType.COMPANY,
                "status": CustomerStatus.ACTIVE,
                "email": "contact@alrajhifarms.sa",
                "phone": "+966-11-402-1002",
                "mobile": "+966-50-502-2002",
                "address_line1": "Industrial City, Plot 456",
                "city": "Riyadh",
                "state_province": "Riyadh", 
                "postal_code": "11432",
                "country": "Saudi Arabia",
                "tax_id": "300123456789",
                "commercial_registration": "1010123456",
                "created_by": "admin@reprotech.com"
            },
            {
                "customer_code": "RES-2025-0001",
                "name": "King Saud University Research Center",
                "type": CustomerType.RESEARCH,
                "status": CustomerStatus.ACTIVE,
                "email": "research@ksu.edu.sa",
                "phone": "+966-11-403-1003",
                "address_line1": "King Saud University Campus",
                "city": "Riyadh",
                "state_province": "Riyadh",
                "postal_code": "11451",
                "country": "Saudi Arabia",
                "created_by": "admin@reprotech.com"
            },
            {
                "customer_code": "FRM-2025-0001",
                "name": "Desert Rose Ranch",
                "type": CustomerType.FARM,
                "status": CustomerStatus.ACTIVE,
                "email": "info@desertroseranch.sa",
                "phone": "+966-12-404-1004",
                "mobile": "+966-50-504-2004",
                "address_line1": "Highway 40, KM 25",
                "city": "Jeddah",
                "state_province": "Makkah",
                "postal_code": "21432",
                "country": "Saudi Arabia",
                "payment_terms": 30,
                "credit_limit": 500000,  # 5000 SAR in halalas
                "created_by": "admin@reprotech.com"
            },
            {
                "customer_code": "GOV-2025-0001",
                "name": "Ministry of Agriculture Research Division",
                "type": CustomerType.GOVERNMENT,
                "status": CustomerStatus.PENDING,
                "email": "research.division@moa.gov.sa",
                "phone": "+966-11-405-1005",
                "address_line1": "Government Quarter, Building 7",
                "city": "Riyadh",
                "state_province": "Riyadh",
                "postal_code": "11162",
                "country": "Saudi Arabia",
                "created_by": "admin@reprotech.com"
            }
        ]
        
        created_customers = []
        for customer_data in customers_data:
            customer = Customer(**customer_data)
            db.add(customer)
            created_customers.append(customer)
        
        await db.flush()  # Get customer IDs
        
        # Create customer contacts
        contacts_data = [
            # Dr. Ahmed Al-Rashid contacts
            {
                "customer_id": created_customers[0].id,
                "contact_type": ContactType.PRIMARY,
                "first_name": "Ahmed",
                "last_name": "Al-Rashid",
                "title": "Dr.",
                "email": "ahmed.alrashid@email.sa",
                "phone": "+966-11-401-1001",
                "mobile": "+966-50-501-2001",
                "is_primary": True,
                "is_active": True
            },
            # Al-Rajhi Farms contacts
            {
                "customer_id": created_customers[1].id,
                "contact_type": ContactType.PRIMARY,
                "first_name": "Mohammad",
                "last_name": "Al-Rajhi",
                "title": "Manager",
                "email": "manager@alrajhifarms.sa",
                "phone": "+966-11-402-1002",
                "mobile": "+966-50-502-2002",
                "is_primary": True,
                "is_active": True
            },
            {
                "customer_id": created_customers[1].id,
                "contact_type": ContactType.TECHNICAL,
                "first_name": "Hassan",
                "last_name": "Al-Otaibi",
                "title": "Veterinarian",
                "department": "Animal Health",
                "email": "vet@alrajhifarms.sa",
                "phone": "+966-11-402-1003",
                "mobile": "+966-50-502-2003",
                "is_primary": False,
                "is_active": True
            },
            # King Saud University contacts
            {
                "customer_id": created_customers[2].id,
                "contact_type": ContactType.PRIMARY,
                "first_name": "Sarah",
                "last_name": "Al-Mansouri",
                "title": "Dr.",
                "department": "Animal Sciences",
                "email": "s.almansouri@ksu.edu.sa",
                "phone": "+966-11-403-1003",
                "mobile": "+966-50-503-2003",
                "is_primary": True,
                "is_active": True
            }
        ]
        
        for contact_data in contacts_data:
            contact = CustomerContact(**contact_data)
            db.add(contact)
        
        # Get breed objects for animals
        holstein_result = await db.execute(select(Breed).where(Breed.code == "HOL"))
        holstein = holstein_result.scalar_one()
        
        angus_result = await db.execute(select(Breed).where(Breed.code == "ANG"))
        angus = angus_result.scalar_one()
        
        dromedary_result = await db.execute(select(Breed).where(Breed.code == "DRO"))
        dromedary = dromedary_result.scalar_one()
        
        arabian_result = await db.execute(select(Breed).where(Breed.code == "ARB"))
        arabian = arabian_result.scalar_one()
        
        # Create sample animals
        animals_data = [
            {
                "name": "Bessie",
                "tag_number": "HOL-001",
                "species_id": cattle.id,
                "breed_id": holstein.id,
                "sex": Sex.FEMALE,
                "birth_date": date(2022, 3, 15),
                "birth_weight": Decimal("45.5"),
                "status": AnimalStatus.ACTIVE,
                "location": "Barn A - Stall 1",
                "customer_id": created_customers[1].id,  # Al-Rajhi Farms
                "color_marking": "Black and white patches",
                "notes": "Excellent milk producer"
            },
            {
                "name": "Thunder",
                "tag_number": "ANG-001", 
                "species_id": cattle.id,
                "breed_id": angus.id,
                "sex": Sex.MALE,
                "birth_date": date(2021, 8, 22),
                "birth_weight": Decimal("42.3"),
                "status": AnimalStatus.ACTIVE,
                "location": "Barn B - Stall 5",
                "customer_id": created_customers[1].id,  # Al-Rajhi Farms
                "color_marking": "Solid black",
                "notes": "Prime breeding bull"
            },
            {
                "name": "Sahara",
                "tag_number": "DRO-001",
                "species_id": camel.id,
                "breed_id": dromedary.id,
                "sex": Sex.FEMALE,
                "birth_date": date(2020, 12, 10),
                "birth_weight": Decimal("38.7"),
                "status": AnimalStatus.ACTIVE,
                "location": "Camel Enclosure 1",
                "customer_id": created_customers[3].id,  # Desert Rose Ranch
                "color_marking": "Light brown with darker legs",
                "notes": "Racing bloodline"
            },
            {
                "name": "Storm",
                "tag_number": "ARB-001",
                "species_id": horse.id,
                "breed_id": arabian.id,
                "sex": Sex.MALE,
                "birth_date": date(2019, 5, 8),
                "birth_weight": Decimal("55.2"),
                "status": AnimalStatus.ACTIVE,
                "location": "Horse Stable - Box 3",
                "customer_id": created_customers[0].id,  # Dr. Ahmed Al-Rashid
                "color_marking": "Chestnut with white blaze",
                "notes": "Champion bloodline"
            }
        ]
        
        created_animals = []
        for animal_data in animals_data:
            animal = Animal(**animal_data)
            db.add(animal)
            created_animals.append(animal)
        
        await db.flush()  # Get animal IDs
        
        # Get branch objects
        main_branch_result = await db.execute(select(Branch).where(Branch.code == "MAIN"))
        main_branch = main_branch_result.scalar_one()
        
        lab_branch_result = await db.execute(select(Branch).where(Branch.code == "LAB"))
        lab_branch = lab_branch_result.scalar_one()
        
        # Create internal numbers for animals
        internal_numbers_data = [
            # Bessie
            {
                "animal_id": created_animals[0].id,
                "number": "RT-BOV-2024-0001",
                "number_type": InternalNumberType.HERD,
                "branch_id": main_branch.id,
                "is_primary": True,
                "assigned_date": datetime.now()
            },
            # Thunder
            {
                "animal_id": created_animals[1].id,
                "number": "RT-BOV-2024-0002", 
                "number_type": InternalNumberType.HERD,
                "branch_id": main_branch.id,
                "is_primary": True,
                "assigned_date": datetime.now()
            },
            # Sahara
            {
                "animal_id": created_animals[2].id,
                "number": "RT-CAM-2024-0001",
                "number_type": InternalNumberType.HERD,
                "branch_id": main_branch.id,
                "is_primary": True,
                "assigned_date": datetime.now()
            },
            {
                "animal_id": created_animals[2].id,
                "number": "LAB-CAM-001",
                "number_type": InternalNumberType.LABORATORY,
                "branch_id": lab_branch.id,
                "is_primary": False,
                "assigned_date": datetime.now()
            },
            # Storm
            {
                "animal_id": created_animals[3].id,
                "number": "RT-EQU-2024-0001",
                "number_type": InternalNumberType.REGISTRY,
                "branch_id": main_branch.id,
                "is_primary": True,
                "assigned_date": datetime.now()
            }
        ]
        
        for internal_number_data in internal_numbers_data:
            internal_number = InternalNumber(**internal_number_data)
            db.add(internal_number)
        
        await db.commit()
        logger.info("Basic seed data created successfully")
        
    except Exception as e:
        await db.rollback()
        logger.error(f"Error seeding basic data: {e}")
        raise 