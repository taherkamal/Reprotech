"""
PHENOTYPE CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.phenotype import Phenotype
from app.schemas.phenotype import PhenotypeCreate, PhenotypeUpdate


class CRUDPhenotype(CRUDBase[Phenotype, PhenotypeCreate, PhenotypeUpdate]):
    """
    CRUD operations for Phenotype
    """
    pass


phenotype_crud = CRUDPhenotype(Phenotype)
