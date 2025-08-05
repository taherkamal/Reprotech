"""
ULTRASOUND CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.ultrasound import Ultrasound
from app.schemas.ultrasound import UltrasoundCreate, UltrasoundUpdate


class CRUDUltrasound(CRUDBase[Ultrasound, UltrasoundCreate, UltrasoundUpdate]):
    """
    CRUD operations for Ultrasound
    """
    pass


ultrasound_crud = CRUDUltrasound(Ultrasound)
