"""
REPRODUCTION CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.reproduction import Reproduction
from app.schemas.reproduction import ReproductionCreate, ReproductionUpdate


class CRUDReproduction(CRUDBase[Reproduction, ReproductionCreate, ReproductionUpdate]):
    """
    CRUD operations for Reproduction
    """
    pass


reproduction_crud = CRUDReproduction(Reproduction)
