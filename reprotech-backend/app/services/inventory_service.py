"""
Inventory service for Reprotech backend.
Handles business logic for inventory management.
"""

from typing import List, Optional, Dict, Any
from datetime import datetime, date, timedelta
from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
import uuid

from app.models.inventory import (
    InventoryItem, StockMovement, InventoryCategory, 
    InventorySupplier, StorageLocation, ItemStatus, MovementType
)
from app.schemas.inventory import (
    InventoryItemCreate, InventoryItemUpdate, InventoryFilters,
    StockMovement as StockMovementSchema
)
from app.core.exceptions import NotFoundException, ValidationException


class InventoryService:
    """Service for inventory management operations"""
    
    async def get_items(
        self, 
        db: AsyncSession, 
        filters: InventoryFilters
    ) -> Dict[str, Any]:
        """Get inventory items with filtering and pagination"""
        query = select(InventoryItem).where(InventoryItem.deleted_at.is_(None))
        
        # Apply filters
        if filters.search:
            search_term = f"%{filters.search}%"
            query = query.where(
                or_(
                    InventoryItem.item_name.ilike(search_term),
                    InventoryItem.item_code.ilike(search_term),
                    InventoryItem.description.ilike(search_term),
                    InventoryItem.barcode.ilike(search_term)
                )
            )
        
        if filters.category:
            query = query.where(InventoryItem.category == filters.category)
        
        if filters.status:
            query = query.where(InventoryItem.status == filters.status)
        
        if filters.supplier_id:
            query = query.where(InventoryItem.supplier_id == filters.supplier_id)
        
        if filters.location:
            query = query.where(InventoryItem.storage_location.ilike(f"%{filters.location}%"))
        
        if filters.low_stock:
            query = query.where(InventoryItem.current_stock <= InventoryItem.minimum_stock)
        
        if filters.expiring_soon:
            expiry_threshold = date.today() + timedelta(days=30)
            query = query.where(
                and_(
                    InventoryItem.expiry_date.isnot(None),
                    InventoryItem.expiry_date <= expiry_threshold
                )
            )
        
        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await db.scalar(count_query)
        
        # Apply pagination
        query = query.offset(filters.offset).limit(filters.limit)
        query = query.order_by(InventoryItem.item_name)
        
        # Execute query
        result = await db.execute(query)
        items = result.scalars().all()
        
        return {
            "data": items,
            "total": total,
            "limit": filters.limit,
            "offset": filters.offset
        }
    
    async def get_item(self, db: AsyncSession, item_id: str) -> InventoryItem:
        """Get single inventory item by ID"""
        query = select(InventoryItem).where(
            and_(
                InventoryItem.item_id == item_id,
                InventoryItem.deleted_at.is_(None)
            )
        ).options(selectinload(InventoryItem.movements))
        
        result = await db.execute(query)
        item = result.scalar_one_or_none()
        
        if not item:
            raise NotFoundException(f"Inventory item {item_id} not found")
        
        return item
    
    async def create_item(
        self, 
        db: AsyncSession, 
        item_data: InventoryItemCreate,
        created_by: str
    ) -> InventoryItem:
        """Create new inventory item"""
        # Generate item ID
        item_id = f"INV-{datetime.utcnow().strftime('%Y%m')}-{str(uuid.uuid4())[:8].upper()}"
        
        # Create item
        db_item = InventoryItem(
            item_id=item_id,
            created_by=created_by,
            updated_by=created_by,
            **item_data.dict()
        )
        
        db.add(db_item)
        
        # Create initial stock movement if stock > 0
        if item_data.current_stock > 0:
            movement = StockMovement(
                item_id=item_id,
                movement_type=MovementType.IN,
                quantity=item_data.current_stock,
                reference_type="INITIAL",
                notes="Initial stock",
                performed_by=created_by,
                stock_before=0,
                stock_after=item_data.current_stock
            )
            db.add(movement)
        
        await db.commit()
        await db.refresh(db_item)
        
        return db_item
    
    async def update_item(
        self,
        db: AsyncSession,
        item_id: str,
        item_data: InventoryItemUpdate,
        updated_by: str
    ) -> InventoryItem:
        """Update inventory item"""
        item = await self.get_item(db, item_id)
        
        # Track stock changes
        old_stock = item.current_stock
        
        # Update fields
        update_data = item_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(item, field, value)
        
        item.updated_by = updated_by
        item.updated_at = datetime.utcnow()
        
        # Create stock movement if stock changed
        if "current_stock" in update_data and update_data["current_stock"] != old_stock:
            movement = StockMovement(
                item_id=item_id,
                movement_type=MovementType.ADJUSTMENT,
                quantity=update_data["current_stock"] - old_stock,
                reference_type="MANUAL_ADJUSTMENT",
                notes="Stock level adjusted",
                performed_by=updated_by,
                stock_before=old_stock,
                stock_after=update_data["current_stock"]
            )
            db.add(movement)
        
        await db.commit()
        await db.refresh(item)
        
        return item
    
    async def delete_item(
        self,
        db: AsyncSession,
        item_id: str,
        deleted_by: str
    ) -> bool:
        """Soft delete inventory item"""
        item = await self.get_item(db, item_id)
        
        item.deleted_at = datetime.utcnow()
        item.deleted_by = deleted_by
        
        await db.commit()
        
        return True
    
    async def adjust_stock(
        self,
        db: AsyncSession,
        item_id: str,
        quantity: int,
        movement_type: str,
        reference_type: Optional[str] = None,
        reference_id: Optional[str] = None,
        notes: Optional[str] = None,
        performed_by: str = "system"
    ) -> StockMovement:
        """Adjust stock levels with movement tracking"""
        item = await self.get_item(db, item_id)
        
        old_stock = item.current_stock
        
        if movement_type == "IN":
            new_stock = old_stock + quantity
        elif movement_type == "OUT":
            new_stock = old_stock - quantity
            if new_stock < 0:
                raise ValidationException(f"Insufficient stock. Available: {old_stock}, Requested: {quantity}")
        else:
            new_stock = old_stock + quantity  # For adjustments, quantity can be positive or negative
        
        # Update stock
        item.current_stock = new_stock
        item.last_used = datetime.utcnow() if movement_type == "OUT" else item.last_used
        item.last_restocked = datetime.utcnow() if movement_type == "IN" else item.last_restocked
        
        # Update status
        if new_stock == 0:
            item.status = ItemStatus.OUT_OF_STOCK
        elif new_stock <= item.minimum_stock:
            item.status = ItemStatus.ACTIVE  # Could add LOW_STOCK status
        else:
            item.status = ItemStatus.ACTIVE
        
        # Create movement record
        movement = StockMovement(
            item_id=item_id,
            movement_type=MovementType[movement_type],
            quantity=quantity,
            reference_type=reference_type,
            reference_id=reference_id,
            notes=notes,
            performed_by=performed_by,
            stock_before=old_stock,
            stock_after=new_stock
        )
        
        db.add(movement)
        await db.commit()
        await db.refresh(movement)
        
        return movement
    
    async def get_categories(self, db: AsyncSession) -> List[InventoryCategory]:
        """Get all inventory categories"""
        query = select(InventoryCategory).where(
            InventoryCategory.deleted_at.is_(None)
        ).order_by(InventoryCategory.name)
        
        result = await db.execute(query)
        return result.scalars().all()
    
    async def get_suppliers(self, db: AsyncSession) -> List[InventorySupplier]:
        """Get all inventory suppliers"""
        query = select(InventorySupplier).where(
            InventorySupplier.deleted_at.is_(None)
        ).order_by(InventorySupplier.name)
        
        result = await db.execute(query)
        return result.scalars().all()
    
    async def get_locations(self, db: AsyncSession) -> List[StorageLocation]:
        """Get all storage locations"""
        query = select(StorageLocation).where(
            StorageLocation.deleted_at.is_(None)
        ).order_by(StorageLocation.name)
        
        result = await db.execute(query)
        return result.scalars().all()
    
    async def get_low_stock_items(self, db: AsyncSession) -> List[InventoryItem]:
        """Get items that are at or below minimum stock"""
        query = select(InventoryItem).where(
            and_(
                InventoryItem.deleted_at.is_(None),
                InventoryItem.current_stock <= InventoryItem.minimum_stock,
                InventoryItem.status == ItemStatus.ACTIVE
            )
        ).order_by(InventoryItem.current_stock)
        
        result = await db.execute(query)
        return result.scalars().all()
    
    async def get_expiring_items(self, db: AsyncSession, days: int = 30) -> List[InventoryItem]:
        """Get items expiring within specified days"""
        expiry_threshold = date.today() + timedelta(days=days)
        
        query = select(InventoryItem).where(
            and_(
                InventoryItem.deleted_at.is_(None),
                InventoryItem.expiry_date.isnot(None),
                InventoryItem.expiry_date <= expiry_threshold,
                InventoryItem.status == ItemStatus.ACTIVE
            )
        ).order_by(InventoryItem.expiry_date)
        
        result = await db.execute(query)
        return result.scalars().all()


# Create service instance
inventory_service = InventoryService()
