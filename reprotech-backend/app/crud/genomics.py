"""
GENOMICS CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.genomics import Genomics
from app.schemas.genomics import GenomicsCreate, GenomicsUpdate


class CRUDGenomics(CRUDBase[Genomics, GenomicsCreate, GenomicsUpdate]):
    """
    CRUD operations for Genomics
    """
    pass


genomics_crud = CRUDGenomics(Genomics)
