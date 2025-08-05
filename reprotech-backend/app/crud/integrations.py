"""
INTEGRATIONS CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.integrations import Integrations
from app.schemas.integrations import IntegrationsCreate, IntegrationsUpdate


class CRUDIntegrations(CRUDBase[Integrations, IntegrationsCreate, IntegrationsUpdate]):
    """
    CRUD operations for Integrations
    """
    pass


integrations_crud = CRUDIntegrations(Integrations)
