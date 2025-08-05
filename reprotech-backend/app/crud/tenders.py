"""
TENDERS CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.tenders import Tenders
from app.schemas.tenders import TendersCreate, TendersUpdate


class CRUDTenders(CRUDBase[Tenders, TendersCreate, TendersUpdate]):
    """
    CRUD operations for Tenders
    """
    pass


tenders_crud = CRUDTenders(Tenders)
