"""
LAB RESULTS CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.lab_results import LabResults
from app.schemas.lab_results import LabResultsCreate, LabResultsUpdate


class CRUDLabResults(CRUDBase[LabResults, LabResultsCreate, LabResultsUpdate]):
    """
    CRUD operations for LabResults
    """
    pass


lab_results_crud = CRUDLabResults(LabResults)
