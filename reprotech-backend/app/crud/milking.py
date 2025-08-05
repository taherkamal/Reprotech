"""
MILKING CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.milking import Milking
from app.schemas.milking import MilkingCreate, MilkingUpdate


class CRUDMilking(CRUDBase[Milking, MilkingCreate, MilkingUpdate]):
    """
    CRUD operations for Milking
    """
    pass


milking_crud = CRUDMilking(Milking)
