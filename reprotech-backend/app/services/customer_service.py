"""
Customer service module.

This module provides business logic for customer management including
CRUD operations, search, filtering, and statistics.
"""

import logging
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any, Tuple
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, desc
from sqlalchemy.orm import selectinload
from sqlalchemy.exc import IntegrityError

from app.models.customer import Customer, CustomerContact, CustomerType, CustomerStatus, ContactType
from app.schemas.customer import (
    CustomerCreate, CustomerUpdate, CustomerFilter, CustomerStats,
    CustomerContactCreate, CustomerContactUpdate
)

logger = logging.getLogger(__name__)

class CustomerService:
    """Service class for customer management operations."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def generate_customer_code(self, customer_type: CustomerType) -> str:
        """Generate unique customer code based on type and sequence."""
        # Get prefix based on customer type
        prefixes = {
            CustomerType.INDIVIDUAL: "IND",
            CustomerType.COMPANY: "COM", 
            CustomerType.GOVERNMENT: "GOV",
            CustomerType.RESEARCH: "RES",
            CustomerType.FARM: "FRM"
        }
        prefix = prefixes.get(customer_type, "CUS")
        
        # Get current year
        year = datetime.now().year
        
        # Find next sequence number for this type and year
        pattern = f"{prefix}-{year}-%"
        result = await self.db.execute(
            select(func.count(Customer.id))
            .where(Customer.customer_code.like(pattern))
        )
        count = result.scalar() or 0
        next_seq = count + 1
        
        return f"{prefix}-{year}-{next_seq:04d}"
    
    async def create_customer(
        self, 
        customer_data: CustomerCreate,
        created_by: Optional[str] = None
    ) -> Customer:
        """Create a new customer with contacts."""
        try:
            # Generate customer code if not provided
            if not customer_data.customer_code:
                customer_code = await self.generate_customer_code(customer_data.type)
            else:
                customer_code = customer_data.customer_code
                
                # Check if code already exists
                existing = await self.db.execute(
                    select(Customer).where(Customer.customer_code == customer_code)
                )
                if existing.scalar_one_or_none():
                    raise ValueError(f"Customer code {customer_code} already exists")
            
            # Create customer data dict
            customer_dict = customer_data.model_dump(exclude={'contacts'})
            customer_dict['customer_code'] = customer_code
            customer_dict['created_by'] = created_by
            customer_dict['updated_by'] = created_by
            
            # Create customer
            customer = Customer(**customer_dict)
            self.db.add(customer)
            
            # Flush to get customer ID
            await self.db.flush()
            
            # Create contacts if provided
            if customer_data.contacts:
                for contact_data in customer_data.contacts:
                    contact_dict = contact_data.model_dump()
                    contact_dict['customer_id'] = customer.id
                    contact = CustomerContact(**contact_dict)
                    self.db.add(contact)
            
            await self.db.commit()
            await self.db.refresh(customer)
            
            logger.info(f"Customer created: {customer.customer_code}")
            return customer
            
        except IntegrityError as e:
            await self.db.rollback()
            logger.error(f"Database integrity error creating customer: {e}")
            raise ValueError("Customer with this information already exists")
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating customer: {e}")
            raise
    
    async def get_customer(self, customer_id: UUID) -> Optional[Customer]:
        """Get customer by ID with contacts and animals."""
        result = await self.db.execute(
            select(Customer)
            .options(
                selectinload(Customer.contacts),
                selectinload(Customer.animals)
            )
            .where(Customer.id == customer_id)
        )
        return result.scalar_one_or_none()
    
    async def get_customer_by_code(self, customer_code: str) -> Optional[Customer]:
        """Get customer by customer code with contacts and animals."""
        result = await self.db.execute(
            select(Customer)
            .options(
                selectinload(Customer.contacts),
                selectinload(Customer.animals)
            )
            .where(Customer.customer_code == customer_code)
        )
        return result.scalar_one_or_none()
    
    async def update_customer(
        self,
        customer_id: UUID,
        customer_data: CustomerUpdate,
        updated_by: Optional[str] = None
    ) -> Optional[Customer]:
        """Update customer information."""
        try:
            # Get existing customer
            customer = await self.get_customer(customer_id)
            if not customer:
                return None
            
            # Update fields
            update_data = customer_data.model_dump(exclude_unset=True)
            update_data['updated_by'] = updated_by
            
            for field, value in update_data.items():
                setattr(customer, field, value)
            
            await self.db.commit()
            await self.db.refresh(customer)
            
            logger.info(f"Customer updated: {customer.customer_code}")
            return customer
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating customer {customer_id}: {e}")
            raise
    
    async def delete_customer(self, customer_id: UUID) -> bool:
        """Delete customer and all related contacts."""
        try:
            customer = await self.get_customer(customer_id)
            if not customer:
                return False
            
            # Check if customer has animals (should prevent deletion)
            from app.models.animal import Animal
            animals_result = await self.db.execute(
                select(func.count(Animal.id)).where(Animal.customer_id == customer_id)
            )
            animal_count = animals_result.scalar() or 0
            
            if animal_count > 0:
                raise ValueError(f"Cannot delete customer with {animal_count} animals")
            
            await self.db.delete(customer)
            await self.db.commit()
            
            logger.info(f"Customer deleted: {customer.customer_code}")
            return True
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting customer {customer_id}: {e}")
            raise
    
    async def search_customers(
        self,
        filters: CustomerFilter,
        page: int = 1,
        page_size: int = 25
    ) -> Tuple[List[Customer], int]:
        """Search customers with filters and pagination."""
        # Build query with animal relationships
        query = select(Customer).options(
            selectinload(Customer.contacts),
            selectinload(Customer.animals)
        )
        conditions = []
        
        # Apply filters
        if filters.name:
            conditions.append(Customer.name.ilike(f"%{filters.name}%"))
        
        if filters.type:
            conditions.append(Customer.type == filters.type)
            
        if filters.status:
            conditions.append(Customer.status == filters.status)
            
        if filters.city:
            conditions.append(Customer.city.ilike(f"%{filters.city}%"))
            
        if filters.country:
            conditions.append(Customer.country.ilike(f"%{filters.country}%"))
            
        if filters.branch_id:
            conditions.append(Customer.branch_id == filters.branch_id)
            
        if filters.created_after:
            conditions.append(Customer.created_at >= filters.created_after)
            
        if filters.created_before:
            conditions.append(Customer.created_at <= filters.created_before)
        
        # Apply conditions
        if conditions:
            query = query.where(and_(*conditions))
        
        # Get total count
        count_query = select(func.count(Customer.id))
        if conditions:
            count_query = count_query.where(and_(*conditions))
        
        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0
        
        # Apply pagination and ordering
        query = query.order_by(desc(Customer.created_at))
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)
        
        # Execute query
        result = await self.db.execute(query)
        customers = result.scalars().all()
        
        # Manually set animals_count for each customer
        customers_with_count = []
        for customer in customers:
            # Count animals linked to this customer
            animals_count = len(customer.animals) if customer.animals else 0
            
            # Convert to Pydantic model and set animals_count
            customer_dict = {
                'id': customer.id,
                'customer_code': customer.customer_code,
                'name': customer.name,
                'type': customer.type,
                'status': customer.status,
                'email': customer.email,
                'phone': customer.phone,
                'mobile': customer.mobile,
                'fax': customer.fax,
                'website': customer.website,
                'address_line1': customer.address_line1,
                'address_line2': customer.address_line2,
                'city': customer.city,
                'state_province': customer.state_province,
                'postal_code': customer.postal_code,
                'country': customer.country,
                'tax_id': customer.tax_id,
                'commercial_registration': customer.commercial_registration,
                'business_license': customer.business_license,
                'notes': customer.notes,
                'credit_limit': customer.credit_limit,
                'payment_terms': customer.payment_terms,
                'branch_id': customer.branch_id,
                'created_by': customer.created_by,
                'updated_by': customer.updated_by,
                'created_at': customer.created_at,
                'updated_at': customer.updated_at,
                'contacts': customer.contacts,
                'animals_count': animals_count
            }
            customers_with_count.append(customer_dict)
        
        return customers_with_count, total
    
    async def get_customer_statistics(self) -> CustomerStats:
        """Get customer statistics."""
        # Total customers
        total_result = await self.db.execute(select(func.count(Customer.id)))
        total = total_result.scalar() or 0
        
        # Customers by status
        active_result = await self.db.execute(
            select(func.count(Customer.id)).where(Customer.status == CustomerStatus.ACTIVE)
        )
        active = active_result.scalar() or 0
        
        pending_result = await self.db.execute(
            select(func.count(Customer.id)).where(Customer.status == CustomerStatus.PENDING)
        )
        pending = pending_result.scalar() or 0
        
        inactive_result = await self.db.execute(
            select(func.count(Customer.id)).where(Customer.status == CustomerStatus.INACTIVE)
        )
        inactive = inactive_result.scalar() or 0
        
        # Customers by type
        type_result = await self.db.execute(
            select(Customer.type, func.count(Customer.id))
            .group_by(Customer.type)
        )
        customers_by_type = {row[0].value: row[1] for row in type_result.all()}
        
        # Customers by city (top 10)
        city_result = await self.db.execute(
            select(Customer.city, func.count(Customer.id))
            .where(Customer.city.is_not(None))
            .group_by(Customer.city)
            .order_by(desc(func.count(Customer.id)))
            .limit(10)
        )
        customers_by_city = {row[0]: row[1] for row in city_result.all()}
        
        # Recent registrations (last 30 days)
        thirty_days_ago = datetime.now() - timedelta(days=30)
        recent_result = await self.db.execute(
            select(func.count(Customer.id))
            .where(Customer.created_at >= thirty_days_ago)
        )
        recent = recent_result.scalar() or 0
        
        return CustomerStats(
            total_customers=total,
            active_customers=active,
            pending_customers=pending,
            inactive_customers=inactive,
            customers_by_type=customers_by_type,
            customers_by_city=customers_by_city,
            recent_registrations=recent
        )
    
    # Contact management methods
    async def add_contact(
        self,
        customer_id: UUID,
        contact_data: CustomerContactCreate
    ) -> CustomerContact:
        """Add a new contact to a customer."""
        try:
            # Check if customer exists
            customer = await self.get_customer(customer_id)
            if not customer:
                raise ValueError("Customer not found")
            
            # If this is set as primary, unset other primary contacts
            if contact_data.is_primary:
                await self.db.execute(
                    select(CustomerContact)
                    .where(
                        and_(
                            CustomerContact.customer_id == customer_id,
                            CustomerContact.is_primary == True
                        )
                    )
                )
                existing_primary = await self.db.execute(
                    select(CustomerContact)
                    .where(
                        and_(
                            CustomerContact.customer_id == customer_id,
                            CustomerContact.is_primary == True
                        )
                    )
                )
                for contact in existing_primary.scalars():
                    contact.is_primary = False
            
            # Create contact
            contact_dict = contact_data.model_dump()
            contact_dict['customer_id'] = customer_id
            contact = CustomerContact(**contact_dict)
            
            self.db.add(contact)
            await self.db.commit()
            await self.db.refresh(contact)
            
            logger.info(f"Contact added to customer {customer.customer_code}")
            return contact
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error adding contact to customer {customer_id}: {e}")
            raise
    
    async def update_contact(
        self,
        contact_id: UUID,
        contact_data: CustomerContactUpdate
    ) -> Optional[CustomerContact]:
        """Update a customer contact."""
        try:
            # Get existing contact
            result = await self.db.execute(
                select(CustomerContact).where(CustomerContact.id == contact_id)
            )
            contact = result.scalar_one_or_none()
            
            if not contact:
                return None
            
            # If setting as primary, unset other primary contacts for this customer
            if contact_data.is_primary:
                await self.db.execute(
                    select(CustomerContact)
                    .where(
                        and_(
                            CustomerContact.customer_id == contact.customer_id,
                            CustomerContact.id != contact_id,
                            CustomerContact.is_primary == True
                        )
                    )
                )
                existing_primary = await self.db.execute(
                    select(CustomerContact)
                    .where(
                        and_(
                            CustomerContact.customer_id == contact.customer_id,
                            CustomerContact.id != contact_id,
                            CustomerContact.is_primary == True
                        )
                    )
                )
                for existing_contact in existing_primary.scalars():
                    existing_contact.is_primary = False
            
            # Update fields
            update_data = contact_data.model_dump(exclude_unset=True)
            for field, value in update_data.items():
                setattr(contact, field, value)
            
            await self.db.commit()
            await self.db.refresh(contact)
            
            logger.info(f"Contact updated: {contact_id}")
            return contact
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating contact {contact_id}: {e}")
            raise
    
    async def delete_contact(self, contact_id: UUID) -> bool:
        """Delete a customer contact."""
        try:
            result = await self.db.execute(
                select(CustomerContact).where(CustomerContact.id == contact_id)
            )
            contact = result.scalar_one_or_none()
            
            if not contact:
                return False
            
            await self.db.delete(contact)
            await self.db.commit()
            
            logger.info(f"Contact deleted: {contact_id}")
            return True
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting contact {contact_id}: {e}")
            raise 