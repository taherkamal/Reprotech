"""
MONITORING CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.monitoring import Monitoring
from app.schemas.monitoring import MonitoringCreate, MonitoringUpdate


class CRUDMonitoring(CRUDBase[Monitoring, MonitoringCreate, MonitoringUpdate]):
    """
    CRUD operations for Monitoring
    """
    pass


monitoring_crud = CRUDMonitoring(Monitoring)
