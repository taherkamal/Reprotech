"""
MEDIA CRUD operations
"""

from app.crud.base import CRUDBase
from app.models.media import Media
from app.schemas.media import MediaCreate, MediaUpdate


class CRUDMedia(CRUDBase[Media, MediaCreate, MediaUpdate]):
    """
    CRUD operations for Media
    """
    pass


media_crud = CRUDMedia(Media)
