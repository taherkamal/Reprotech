"""
PROCUREMENT CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.procurement import Procurement
from app.schemas.procurement import ProcurementCreate, ProcurementUpdate


class CRUDProcurement(CRUDBase[Procurement, ProcurementCreate, ProcurementUpdate]):
    """
    CRUD operations for Procurement
    """
    pass


procurement_crud = CRUDProcurement(Procurement)
