"""
SETTINGS CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.settings import Settings
from app.schemas.settings import SettingsCreate, SettingsUpdate


class CRUDSettings(CRUDBase[Settings, SettingsCreate, SettingsUpdate]):
    """
    CRUD operations for Settings
    """
    pass


settings_crud = CRUDSettings(Settings)
