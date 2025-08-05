"""
SEMEN CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.semen import Semen
from app.schemas.semen import SemenCreate, SemenUpdate


class CRUDSemen(CRUDBase[Semen, SemenCreate, SemenUpdate]):
    """
    CRUD operations for Semen
    """
    pass


semen_crud = CRUDSemen(Semen)
