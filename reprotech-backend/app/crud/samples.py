"""
SAMPLES CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.samples import Samples
from app.schemas.samples import SamplesCreate, SamplesUpdate


class CRUDSamples(CRUDBase[Samples, SamplesCreate, SamplesUpdate]):
    """
    CRUD operations for Samples
    """
    pass


samples_crud = CRUDSamples(Samples)
