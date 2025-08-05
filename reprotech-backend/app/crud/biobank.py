"""
BIOBANK CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.biobank import Biobank
from app.schemas.biobank import BiobankCreate, BiobankUpdate


class CRUDBiobank(CRUDBase[Biobank, BiobankCreate, BiobankUpdate]):
    """
    CRUD operations for Biobank
    """
    pass


biobank_crud = CRUDBiobank(Biobank)
