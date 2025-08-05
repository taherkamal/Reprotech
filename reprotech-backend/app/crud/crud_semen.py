from app.crud.base import CRUDBase
from app.models.semen import SemenBatch
from app.schemas.semen import SemenBatchCreate, SemenBatchUpdate

class CRUDSemenBatch(CRUDBase[SemenBatch, SemenBatchCreate, SemenBatchUpdate]):
    pass

semen_batch = CRUDSemenBatch(SemenBatch)
