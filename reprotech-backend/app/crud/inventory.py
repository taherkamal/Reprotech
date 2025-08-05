"""
INVENTORY CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.inventory import Inventory
from app.schemas.inventory import InventoryCreate, InventoryUpdate


class CRUDInventory(CRUDBase[Inventory, InventoryCreate, InventoryUpdate]):
    """
    CRUD operations for Inventory
    """
    pass


inventory_crud = CRUDInventory(Inventory)
