"""
RESEARCH CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.research import Research
from app.schemas.research import ResearchCreate, ResearchUpdate


class CRUDResearch(CRUDBase[Research, ResearchCreate, ResearchUpdate]):
    """
    CRUD operations for Research
    """
    pass


research_crud = CRUDResearch(Research)
