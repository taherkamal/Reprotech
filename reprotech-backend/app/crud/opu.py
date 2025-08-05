"""
OPU CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.opu import Opu
from app.schemas.opu import OpuCreate, OpuUpdate


class CRUDOpu(CRUDBase[Opu, OpuCreate, OpuUpdate]):
    """
    CRUD operations for Opu
    """
    pass


opu_crud = CRUDOpu(Opu)
