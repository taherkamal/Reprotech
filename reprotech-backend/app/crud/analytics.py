"""
ANALYTICS CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.analytics import Analytics
from app.schemas.analytics import AnalyticsCreate, AnalyticsUpdate


class CRUDAnalytics(CRUDBase[Analytics, AnalyticsCreate, AnalyticsUpdate]):
    """
    CRUD operations for Analytics
    """
    pass


analytics_crud = CRUDAnalytics(Analytics)
