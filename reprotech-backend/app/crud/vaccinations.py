"""
VACCINATIONS CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.vaccinations import Vaccinations
from app.schemas.vaccinations import VaccinationsCreate, VaccinationsUpdate


class CRUDVaccinations(CRUDBase[Vaccinations, VaccinationsCreate, VaccinationsUpdate]):
    """
    CRUD operations for Vaccinations
    """
    pass


vaccinations_crud = CRUDVaccinations(Vaccinations)
