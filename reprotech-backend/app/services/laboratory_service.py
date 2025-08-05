"""
Laboratory management service layer.
"""

from typing import List, Optional
from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, func
from fastapi import HTTPException, status, UploadFile
import os
from pathlib import Path

from app.models.laboratory import (
    LabResult, LabTest, LabEquipment, EquipmentMaintenance,
    QualityControl, MediaPreparation, TestStatus, EquipmentStatus,
    QCResult
)
from app.schemas.laboratory import (
    LabResultCreate, LabResultUpdate, LabResultFilter, LabResultSearchResult,
    LabTestCreate, LabEquipmentCreate, QualityControlCreate, MediaPreparationCreate
)


class LaboratoryService:
    def __init__(self, db: Session):
        self.db = db
    
    # Lab Results Management
    async def create_lab_result(self, result_data: LabResultCreate, performed_by_id: int) -> LabResult:
        """Create a new lab result"""
        # Generate unique result code
        count = self.db.query(LabResult).count()
        result_code = f"LAB-{datetime.utcnow().strftime('%Y%m')}-{count + 1:04d}"
        
        # Validate test exists
        test = self.db.query(LabTest).filter(LabTest.id == result_data.test_id).first()
        if not test:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Lab test not found"
            )
        
        result = LabResult(
            result_code=result_code,
            performed_by_id=performed_by_id,
            **result_data.model_dump()
        )
        
        self.db.add(result)
        self.db.commit()
        self.db.refresh(result)
        return result
    
    async def get_lab_result(self, result_id: int) -> Optional[LabResult]:
        """Get lab result by ID"""
        return self.db.query(LabResult).options(
            joinedload(LabResult.test),
            joinedload(LabResult.animal)
        ).filter(LabResult.id == result_id).first()
    
    async def search_lab_results(self, filter_params: LabResultFilter, skip: int, limit: int) -> LabResultSearchResult:
        """Search lab results with filters"""
        query = self.db.query(LabResult).options(
            joinedload(LabResult.test),
            joinedload(LabResult.animal)
        )
        
        # Apply filters
        if filter_params.animal_id:
            query = query.filter(LabResult.animal_id == filter_params.animal_id)
        
        if filter_params.test_type:
            query = query.join(LabTest).filter(LabTest.category == filter_params.test_type)
        
        if filter_params.status:
            query = query.filter(LabResult.status == filter_params.status)
        
        if filter_params.date_from:
            query = query.filter(LabResult.test_date >= filter_params.date_from)
        
        if filter_params.date_to:
            query = query.filter(LabResult.test_date <= filter_params.date_to)
        
        # Get total count
        total = query.count()
        
        # Apply pagination and ordering
        results = query.order_by(LabResult.test_date.desc()).offset(skip).limit(limit).all()
        
        return LabResultSearchResult(
            items=results,
            total=total,
            skip=skip,
            limit=limit
        )
    
    async def update_lab_result(self, result_id: int, result_data: LabResultUpdate) -> LabResult:
        """Update lab result"""
        result = await self.get_lab_result(result_id)
        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Lab result not found"
            )
        
        update_data = result_data.model_dump(exclude_unset=True)
        
        # If marking as completed, set completion date
        if update_data.get('status') == TestStatus.COMPLETED and not result.completed_date:
            update_data['completed_date'] = datetime.utcnow()
        
        for field, value in update_data.items():
            setattr(result, field, value)
        
        self.db.commit()
        self.db.refresh(result)
        return result
    
    async def delete_lab_result(self, result_id: int):
        """Delete a lab result"""
        result = await self.get_lab_result(result_id)
        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Lab result not found"
            )
        
        self.db.delete(result)
        self.db.commit()
    
    # Lab Tests Catalog
    async def create_lab_test(self, test_data: LabTestCreate) -> LabTest:
        """Create a new lab test type"""
        # Check if test code already exists
        existing = self.db.query(LabTest).filter(LabTest.test_code == test_data.test_code).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Test code {test_data.test_code} already exists"
            )
        
        test = LabTest(**test_data.model_dump())
        self.db.add(test)
        self.db.commit()
        self.db.refresh(test)
        return test
    
    async def list_lab_tests(self, category: Optional[str] = None, is_active: bool = True) -> List[LabTest]:
        """List all available lab tests"""
        query = self.db.query(LabTest)
        
        if category:
            query = query.filter(LabTest.category == category)
        
        query = query.filter(LabTest.is_active == is_active)
        
        return query.order_by(LabTest.name).all()
    
    # Equipment Management
    async def create_equipment(self, equipment_data: LabEquipmentCreate) -> LabEquipment:
        """Register new laboratory equipment"""
        # Check if equipment ID or serial number already exists
        existing = self.db.query(LabEquipment).filter(
            or_(
                LabEquipment.equipment_id == equipment_data.equipment_id,
                LabEquipment.serial_number == equipment_data.serial_number
            )
        ).first()
        
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Equipment ID or serial number already exists"
            )
        
        equipment = LabEquipment(**equipment_data.model_dump())
        self.db.add(equipment)
        self.db.commit()
        self.db.refresh(equipment)
        return equipment
    
    async def list_equipment(self, status: Optional[str] = None, equipment_type: Optional[str] = None) -> List[LabEquipment]:
        """List all laboratory equipment"""
        query = self.db.query(LabEquipment)
        
        if status:
            query = query.filter(LabEquipment.status == status)
        
        if equipment_type:
            query = query.filter(LabEquipment.equipment_type == equipment_type)
        
        return query.order_by(LabEquipment.name).all()
    
    async def record_maintenance(
        self, 
        equipment_id: int, 
        maintenance_date: datetime,
        notes: str,
        next_maintenance_date: Optional[datetime],
        performed_by_id: int
    ) -> EquipmentMaintenance:
        """Record equipment maintenance"""
        equipment = self.db.query(LabEquipment).filter(LabEquipment.id == equipment_id).first()
        if not equipment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Equipment not found"
            )
        
        # Create maintenance record
        maintenance = EquipmentMaintenance(
            equipment_id=equipment_id,
            maintenance_date=maintenance_date,
            maintenance_type="Routine Maintenance",
            notes=notes,
            next_maintenance_date=next_maintenance_date,
            created_by_id=performed_by_id
        )
        
        # Update equipment maintenance dates
        equipment.last_maintenance = maintenance_date
        if next_maintenance_date:
            equipment.next_maintenance = next_maintenance_date
        
        self.db.add(maintenance)
        self.db.commit()
        self.db.refresh(maintenance)
        return maintenance
    
    # Quality Control
    async def create_quality_control(self, qc_data: QualityControlCreate, performed_by_id: int) -> QualityControl:
        """Create quality control record"""
        # Generate unique QC code
        count = self.db.query(QualityControl).count()
        qc_code = f"QC-{datetime.utcnow().strftime('%Y%m')}-{count + 1:04d}"
        
        qc = QualityControl(
            qc_code=qc_code,
            performed_by_id=performed_by_id,
            **qc_data.model_dump()
        )
        
        self.db.add(qc)
        self.db.commit()
        self.db.refresh(qc)
        return qc
    
    async def list_quality_control(
        self,
        test_type: Optional[str] = None,
        date_from: Optional[date] = None,
        date_to: Optional[date] = None,
        passed_only: bool = False
    ) -> List[QualityControl]:
        """List quality control records"""
        query = self.db.query(QualityControl).options(joinedload(QualityControl.equipment))
        
        if test_type:
            query = query.filter(QualityControl.test_type == test_type)
        
        if date_from:
            query = query.filter(QualityControl.qc_date >= date_from)
        
        if date_to:
            query = query.filter(QualityControl.qc_date <= date_to)
        
        if passed_only:
            query = query.filter(QualityControl.result == QCResult.PASS)
        
        return query.order_by(QualityControl.qc_date.desc()).all()
    
    # Media Preparation
    async def create_media_preparation(self, media_data: MediaPreparationCreate, prepared_by_id: int) -> MediaPreparation:
        """Create media preparation record"""
        # Generate unique batch code
        count = self.db.query(MediaPreparation).count()
        batch_code = f"MEDIA-{datetime.utcnow().strftime('%Y%m')}-{count + 1:04d}"
        
        media = MediaPreparation(
            batch_code=batch_code,
            prepared_by_id=prepared_by_id,
            volume_remaining=media_data.volume_prepared,
            **media_data.model_dump()
        )
        
        self.db.add(media)
        self.db.commit()
        self.db.refresh(media)
        return media
    
    async def list_media_preparations(
        self,
        media_type: Optional[str] = None,
        in_stock_only: bool = False,
        expiring_soon: bool = False
    ) -> List[MediaPreparation]:
        """List media preparation records"""
        query = self.db.query(MediaPreparation)
        
        if media_type:
            query = query.filter(MediaPreparation.media_type == media_type)
        
        if in_stock_only:
            query = query.filter(MediaPreparation.volume_remaining > 0)
        
        if expiring_soon:
            # Within 7 days of expiry
            expiry_threshold = datetime.utcnow() + timedelta(days=7)
            query = query.filter(MediaPreparation.expiry_date <= expiry_threshold)
        
        return query.order_by(MediaPreparation.preparation_date.desc()).all()
    
    # File Upload
    async def save_lab_report(self, result_id: int, file: UploadFile) -> str:
        """Save lab report file"""
        result = await self.get_lab_result(result_id)
        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Lab result not found"
            )
        
        # Create upload directory if it doesn't exist
        upload_dir = Path("uploads/lab_reports")
        upload_dir.mkdir(parents=True, exist_ok=True)
        
        # Generate unique filename
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        file_extension = Path(file.filename).suffix
        filename = f"{result.result_code}_{timestamp}{file_extension}"
        file_path = upload_dir / filename
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Update result with file path
        result.report_file_path = str(file_path)
        self.db.commit()
        
        return str(file_path)
    
    # Analytics
    async def get_analytics_summary(self, date_from: Optional[date] = None, date_to: Optional[date] = None) -> dict:
        """Get laboratory analytics summary"""
        query = self.db.query(LabResult)
        
        if date_from:
            query = query.filter(LabResult.test_date >= date_from)
        
        if date_to:
            query = query.filter(LabResult.test_date <= date_to)
        
        # Total tests
        total_tests = query.count()
        
        # Tests by status
        status_counts = {}
        for status in TestStatus:
            count = query.filter(LabResult.status == status).count()
            status_counts[status.value] = count
        
        # Average turnaround time
        completed_results = query.filter(
            and_(
                LabResult.status == TestStatus.COMPLETED,
                LabResult.completed_date.isnot(None)
            )
        ).all()
        
        if completed_results:
            total_turnaround = sum(
                (r.completed_date - r.received_date).total_seconds() / 3600
                for r in completed_results
            )
            avg_turnaround_hours = total_turnaround / len(completed_results)
        else:
            avg_turnaround_hours = 0
        
        # Tests by category
        category_counts = self.db.query(
            LabTest.category,
            func.count(LabResult.id)
        ).join(LabResult).group_by(LabTest.category).all()
        
        return {
            "total_tests": total_tests,
            "status_distribution": status_counts,
            "average_turnaround_hours": round(avg_turnaround_hours, 2),
            "tests_by_category": dict(category_counts),
            "date_range": {
                "from": date_from.isoformat() if date_from else None,
                "to": date_to.isoformat() if date_to else None
            }
        }
    
    async def get_turnaround_time_analytics(
        self,
        test_type: Optional[str] = None,
        date_from: Optional[date] = None,
        date_to: Optional[date] = None
    ) -> dict:
        """Get turnaround time analytics for lab tests"""
        query = self.db.query(LabResult).filter(
            and_(
                LabResult.status == TestStatus.COMPLETED,
                LabResult.completed_date.isnot(None)
            )
        )
        
        if test_type:
            query = query.join(LabTest).filter(LabTest.category == test_type)
        
        if date_from:
            query = query.filter(LabResult.test_date >= date_from)
        
        if date_to:
            query = query.filter(LabResult.test_date <= date_to)
        
        results = query.all()
        
        if not results:
            return {
                "average_hours": 0,
                "min_hours": 0,
                "max_hours": 0,
                "total_tests": 0
            }
        
        turnaround_times = [
            (r.completed_date - r.received_date).total_seconds() / 3600
            for r in results
        ]
        
        return {
            "average_hours": round(sum(turnaround_times) / len(turnaround_times), 2),
            "min_hours": round(min(turnaround_times), 2),
            "max_hours": round(max(turnaround_times), 2),
            "total_tests": len(results),
            "test_type": test_type,
            "date_range": {
                "from": date_from.isoformat() if date_from else None,
                "to": date_to.isoformat() if date_to else None
            }
        }
