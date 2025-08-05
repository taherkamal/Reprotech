"""
LABORATORY CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.laboratory import Laboratory
from app.schemas.laboratory import LaboratoryCreate, LaboratoryUpdate


class CRUDLaboratory(CRUDBase[Laboratory, LaboratoryCreate, LaboratoryUpdate]):
    """
    CRUD operations for Laboratory
    """
    pass


laboratory_crud = CRUDLaboratory(Laboratory)
