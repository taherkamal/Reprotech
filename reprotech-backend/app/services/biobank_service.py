"""
Biobank management service layer.
"""

from typing import List, Optional, Dict
from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, func
from fastapi import HTTPException, status

from app.models.biobank import (
    BiobankSample, StorageTank, BiobankStorageLocation, TransferLog,
    TemperatureLog, TankMaintenance, TankAlert,
    SampleStatus, TankStatus, TransferStatus, AlertSeverity
)
from app.schemas.biobank import (
    BiobankSampleCreate, BiobankSampleUpdate, BiobankSampleFilter, BiobankSampleSearchResult,
    StorageTankCreate, BiobankStorageLocationCreate, TransferRequestCreate,
    TankMaintenanceCreate, TemperatureLogCreate
)


class BiobankService:
    def __init__(self, db: Session):
        self.db = db
    
    # Sample Management
    async def create_sample(self, sample_data: BiobankSampleCreate, created_by_id: int) -> BiobankSample:
        """Create a new biobank sample record"""
        # Check if sample ID already exists
        existing = self.db.query(BiobankSample).filter(BiobankSample.sample_id == sample_data.sample_id).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Sample ID {sample_data.sample_id} already exists"
            )
        
        # Validate storage location
        location = self.db.query(BiobankStorageLocation).filter(BiobankStorageLocation.id == sample_data.location_id).first()
        if not location:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Storage location not found"
            )
        
        if location.is_occupied and location.current_samples >= location.max_samples:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Storage location is full"
            )
        
        # Create sample
        sample = BiobankSample(
            created_by_id=created_by_id,
            **sample_data.model_dump()
        )
        
        # Update location occupancy
        location.is_occupied = True
        location.current_samples += 1
        
        self.db.add(sample)
        self.db.commit()
        self.db.refresh(sample)
        return sample
    
    async def get_sample(self, sample_id: int) -> Optional[BiobankSample]:
        """Get biobank sample by ID"""
        return self.db.query(BiobankSample).options(
            joinedload(BiobankSample.tank),
            joinedload(BiobankSample.location),
            joinedload(BiobankSample.animal)
        ).filter(BiobankSample.id == sample_id).first()
    
    async def search_samples(self, filter_params: BiobankSampleFilter, skip: int, limit: int) -> BiobankSampleSearchResult:
        """Search biobank samples with filters"""
        query = self.db.query(BiobankSample).options(
            joinedload(BiobankSample.tank),
            joinedload(BiobankSample.location),
            joinedload(BiobankSample.animal)
        )
        
        # Apply filters
        if filter_params.sample_type:
            query = query.filter(BiobankSample.sample_type == filter_params.sample_type)
        
        if filter_params.species:
            # Join with animal table to filter by species
            from app.models.animal import Animal, Species
            query = query.join(Animal).join(Species).filter(Species.name == filter_params.species)
        
        if filter_params.tank_id:
            query = query.filter(BiobankSample.tank_id == filter_params.tank_id)
        
        if filter_params.status:
            query = query.filter(BiobankSample.status == filter_params.status)
        
        if filter_params.search:
            search = f"%{filter_params.search}%"
            query = query.filter(
                or_(
                    BiobankSample.sample_id.ilike(search),
                    BiobankSample.notes.ilike(search)
                )
            )
        
        # Get total count
        total = query.count()
        
        # Apply pagination and ordering
        samples = query.order_by(BiobankSample.storage_date.desc()).offset(skip).limit(limit).all()
        
        return BiobankSampleSearchResult(
            items=samples,
            total=total,
            skip=skip,
            limit=limit
        )
    
    async def update_sample(self, sample_id: int, sample_data: BiobankSampleUpdate) -> BiobankSample:
        """Update biobank sample information"""
        sample = await self.get_sample(sample_id)
        if not sample:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Biobank sample not found"
            )
        
        update_data = sample_data.model_dump(exclude_unset=True)
        
        # Handle location change
        if 'location_id' in update_data and update_data['location_id'] != sample.location_id:
            # Update old location
            old_location = sample.location
            old_location.current_samples -= 1
            if old_location.current_samples == 0:
                old_location.is_occupied = False
            
            # Validate and update new location
            new_location = self.db.query(BiobankStorageLocation).filter(
                BiobankStorageLocation.id == update_data['location_id']
            ).first()
            
            if not new_location:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="New storage location not found"
                )
            
            if new_location.is_occupied and new_location.current_samples >= new_location.max_samples:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="New storage location is full"
                )
            
            new_location.is_occupied = True
            new_location.current_samples += 1
        
        # Update sample
        for field, value in update_data.items():
            setattr(sample, field, value)
        
        self.db.commit()
        self.db.refresh(sample)
        return sample
    
    async def delete_sample(self, sample_id: int, reason: str, deleted_by_id: int):
        """Delete a biobank sample with reason"""
        sample = await self.get_sample(sample_id)
        if not sample:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Biobank sample not found"
            )
        
        # Update location occupancy
        location = sample.location
        location.current_samples -= 1
        if location.current_samples == 0:
            location.is_occupied = False
        
        # Mark as destroyed instead of hard delete
        sample.status = SampleStatus.DESTROYED
        sample.notes = f"{sample.notes or ''}\nDestroyed on {datetime.utcnow().isoformat()} by user {deleted_by_id}. Reason: {reason}"
        
        self.db.commit()
    
    # Storage Tank Management
    async def create_tank(self, tank_data: StorageTankCreate) -> StorageTank:
        """Create a new storage tank"""
        # Check if tank code already exists
        existing = self.db.query(StorageTank).filter(StorageTank.tank_code == tank_data.tank_code).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Tank code {tank_data.tank_code} already exists"
            )
        
        tank = StorageTank(**tank_data.model_dump())
        self.db.add(tank)
        self.db.commit()
        self.db.refresh(tank)
        return tank
    
    async def list_tanks(self, status: Optional[str] = None, tank_type: Optional[str] = None) -> List[StorageTank]:
        """List all storage tanks"""
        query = self.db.query(StorageTank)
        
        if status:
            query = query.filter(StorageTank.status == status)
        
        if tank_type:
            query = query.filter(StorageTank.tank_type == tank_type)
        
        # Add sample count
        tanks = query.all()
        for tank in tanks:
            tank.sample_count = self.db.query(BiobankSample).filter(
                and_(
                    BiobankSample.tank_id == tank.id,
                    BiobankSample.status == SampleStatus.AVAILABLE
                )
            ).count()
        
        return tanks
    
    async def get_tank(self, tank_id: int, include_samples: bool = False) -> StorageTank:
        """Get storage tank details"""
        query = self.db.query(StorageTank)
        
        if include_samples:
            query = query.options(joinedload(StorageTank.samples))
        
        tank = query.filter(StorageTank.id == tank_id).first()
        
        if not tank:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Storage tank not found"
            )
        
        # Add sample count
        tank.sample_count = self.db.query(BiobankSample).filter(
            and_(
                BiobankSample.tank_id == tank.id,
                BiobankSample.status == SampleStatus.AVAILABLE
            )
        ).count()
        
        return tank
    
    async def update_tank_status(self, tank_id: int, status: str, notes: Optional[str], updated_by_id: int) -> StorageTank:
        """Update tank status"""
        tank = await self.get_tank(tank_id)
        
        old_status = tank.status
        tank.status = TankStatus(status)
        
        # Create alert if status is critical
        if tank.status == TankStatus.CRITICAL:
            alert = TankAlert(
                tank_id=tank_id,
                alert_type="TANK_STATUS_CRITICAL",
                severity=AlertSeverity.CRITICAL,
                message=f"Tank {tank.tank_code} status changed to CRITICAL. {notes or ''}",
                trigger_value=0,
                threshold_value=0
            )
            self.db.add(alert)
        
        # Add maintenance record if moving to maintenance
        if tank.status == TankStatus.MAINTENANCE and old_status != TankStatus.MAINTENANCE:
            maintenance = TankMaintenance(
                tank_id=tank_id,
                maintenance_type="Unscheduled Maintenance",
                scheduled_date=datetime.utcnow(),
                description=notes or "Tank moved to maintenance status",
                created_by_id=updated_by_id
            )
            self.db.add(maintenance)
        
        self.db.commit()
        self.db.refresh(tank)
        return tank
    
    # Storage Location Management
    async def create_location(self, location_data: BiobankStorageLocationCreate) -> BiobankStorageLocation:
        """Create a new storage location within a tank"""
        # Validate tank exists
        tank = await self.get_tank(location_data.tank_id)
        
        # Generate location code
        location_code = f"{tank.tank_code}-{location_data.canister or 'X'}-{location_data.goblet or 'X'}-{location_data.position or 'X'}"
        
        # Check if location already exists
        existing = self.db.query(BiobankStorageLocation).filter(BiobankStorageLocation.location_code == location_code).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Location {location_code} already exists"
            )
        
        location = BiobankStorageLocation(
            location_code=location_code,
            **location_data.model_dump()
        )
        
        self.db.add(location)
        self.db.commit()
        self.db.refresh(location)
        return location
    
    async def list_locations(self, tank_id: int, available_only: bool = False) -> List[BiobankStorageLocation]:
        """List storage locations in a tank"""
        query = self.db.query(BiobankStorageLocation).filter(BiobankStorageLocation.tank_id == tank_id)
        
        if available_only:
            query = query.filter(
                or_(
                    BiobankStorageLocation.is_occupied == False,
                    BiobankStorageLocation.current_samples < BiobankStorageLocation.max_samples
                )
            )
        
        return query.order_by(BiobankStorageLocation.canister, BiobankStorageLocation.goblet, BiobankStorageLocation.position).all()
    
    # Sample Transfer Management
    async def create_transfer_request(self, transfer_data: TransferRequestCreate, requested_by_id: int) -> TransferLog:
        """Create a sample transfer request"""
        # Validate sample exists
        sample = await self.get_sample(transfer_data.sample_id)
        if not sample:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Sample not found"
            )
        
        # Validate destination
        to_location = self.db.query(BiobankStorageLocation).filter(
            BiobankStorageLocation.id == transfer_data.to_location_id
        ).first()
        
        if not to_location:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Destination location not found"
            )
        
        if to_location.is_occupied and to_location.current_samples >= to_location.max_samples:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Destination location is full"
            )
        
        # Generate transfer code
        count = self.db.query(TransferLog).count()
        transfer_code = f"TRANS-{datetime.utcnow().strftime('%Y%m')}-{count + 1:04d}"
        
        # Create transfer request
        transfer = TransferLog(
            transfer_code=transfer_code,
            from_tank_id=sample.tank_id,
            from_location_id=sample.location_id,
            requested_by_id=requested_by_id,
            request_date=datetime.utcnow(),
            **transfer_data.model_dump()
        )
        
        self.db.add(transfer)
        self.db.commit()
        self.db.refresh(transfer)
        return transfer
    
    async def list_transfer_requests(
        self,
        status: Optional[str] = None,
        from_date: Optional[date] = None,
        to_date: Optional[date] = None
    ) -> List[TransferLog]:
        """List transfer requests"""
        query = self.db.query(TransferLog).options(
            joinedload(TransferLog.sample)
        )
        
        if status:
            query = query.filter(TransferLog.status == status)
        
        if from_date:
            query = query.filter(TransferLog.request_date >= from_date)
        
        if to_date:
            query = query.filter(TransferLog.request_date <= to_date)
        
        return query.order_by(TransferLog.request_date.desc()).all()
    
    async def approve_transfer(self, transfer_id: int, approved_by_id: int) -> TransferLog:
        """Approve a transfer request"""
        transfer = self.db.query(TransferLog).filter(TransferLog.id == transfer_id).first()
        if not transfer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transfer request not found"
            )
        
        if transfer.status != TransferStatus.REQUESTED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Transfer request is not pending approval"
            )
        
        transfer.status = TransferStatus.APPROVED
        transfer.approved_by_id = approved_by_id
        transfer.approval_date = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(transfer)
        return transfer
    
    async def complete_transfer(self, transfer_id: int, notes: Optional[str], transferred_by_id: int) -> TransferLog:
        """Complete a transfer"""
        transfer = self.db.query(TransferLog).filter(TransferLog.id == transfer_id).first()
        if not transfer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transfer request not found"
            )
        
        if transfer.status != TransferStatus.APPROVED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Transfer must be approved before completion"
            )
        
        # Get sample and locations
        sample = transfer.sample
        from_location = sample.location
        to_location = self.db.query(BiobankStorageLocation).filter(
            BiobankStorageLocation.id == transfer.to_location_id
        ).first()
        
        # Update locations
        from_location.current_samples -= 1
        if from_location.current_samples == 0:
            from_location.is_occupied = False
        
        to_location.is_occupied = True
        to_location.current_samples += 1
        
        # Update sample location
        sample.tank_id = transfer.to_tank_id
        sample.location_id = transfer.to_location_id
        
        # Complete transfer
        transfer.status = TransferStatus.COMPLETED
        transfer.transferred_by_id = transferred_by_id
        transfer.transfer_date = datetime.utcnow()
        if notes:
            transfer.notes = notes
        
        self.db.commit()
        self.db.refresh(transfer)
        return transfer
    
    # Temperature Monitoring
    async def log_temperature(self, tank_id: int, temperature_data: TemperatureLogCreate, recorded_by_id: int) -> TemperatureLog:
        """Log temperature reading for a tank"""
        tank = await self.get_tank(tank_id)
        
        # Create temperature log
        temp_log = TemperatureLog(
            tank_id=tank_id,
            recorded_at=datetime.utcnow(),
            recorded_by_id=recorded_by_id if not temperature_data.is_automated else None,
            **temperature_data.model_dump()
        )
        
        # Update tank current readings
        tank.current_temperature = temperature_data.temperature
        if temperature_data.level_percentage is not None:
            tank.current_level_percentage = temperature_data.level_percentage
        if temperature_data.pressure_psi is not None:
            tank.pressure_psi = temperature_data.pressure_psi
        
        # Check for alerts
        if tank.target_temperature:
            temp_diff = abs(temperature_data.temperature - tank.target_temperature)
            if temp_diff > 5:  # More than 5 degrees difference
                severity = AlertSeverity.CRITICAL if temp_diff > 10 else AlertSeverity.WARNING
                alert = TankAlert(
                    tank_id=tank_id,
                    alert_type="TEMPERATURE_DEVIATION",
                    severity=severity,
                    message=f"Temperature {temperature_data.temperature}°C deviates from target {tank.target_temperature}°C",
                    trigger_value=temperature_data.temperature,
                    threshold_value=tank.target_temperature
                )
                self.db.add(alert)
                temp_log.alert_generated = True
        
        # Check for low level alert
        if temperature_data.level_percentage and temperature_data.level_percentage < 20:
            alert = TankAlert(
                tank_id=tank_id,
                alert_type="LEVEL_LOW",
                severity=AlertSeverity.WARNING if temperature_data.level_percentage > 10 else AlertSeverity.CRITICAL,
                message=f"Tank level at {temperature_data.level_percentage}%",
                trigger_value=temperature_data.level_percentage,
                threshold_value=20
            )
            self.db.add(alert)
            temp_log.alert_generated = True
        
        self.db.add(temp_log)
        self.db.commit()
        self.db.refresh(temp_log)
        return temp_log
    
    async def get_temperature_history(
        self,
        tank_id: int,
        from_date: Optional[datetime] = None,
        to_date: Optional[datetime] = None
    ) -> List[TemperatureLog]:
        """Get temperature history for a tank"""
        query = self.db.query(TemperatureLog).filter(TemperatureLog.tank_id == tank_id)
        
        if from_date:
            query = query.filter(TemperatureLog.recorded_at >= from_date)
        
        if to_date:
            query = query.filter(TemperatureLog.recorded_at <= to_date)
        
        return query.order_by(TemperatureLog.recorded_at.desc()).all()
    
    # Tank Maintenance
    async def schedule_maintenance(self, tank_id: int, maintenance_data: TankMaintenanceCreate, created_by_id: int) -> TankMaintenance:
        """Schedule tank maintenance"""
        tank = await self.get_tank(tank_id)
        
        maintenance = TankMaintenance(
            tank_id=tank_id,
            created_by_id=created_by_id,
            **maintenance_data.model_dump()
        )
        
        # Update tank next maintenance date
        tank.next_maintenance = maintenance_data.scheduled_date
        
        self.db.add(maintenance)
        self.db.commit()
        self.db.refresh(maintenance)
        return maintenance
    
    async def get_upcoming_maintenance(self, days_ahead: int) -> List[TankMaintenance]:
        """Get upcoming maintenance schedules"""
        cutoff_date = datetime.utcnow() + timedelta(days=days_ahead)
        
        return self.db.query(TankMaintenance).options(
            joinedload(TankMaintenance.tank)
        ).filter(
            and_(
                TankMaintenance.scheduled_date <= cutoff_date,
                TankMaintenance.is_completed == False
            )
        ).order_by(TankMaintenance.scheduled_date).all()
    
    # Analytics and Reports
    async def get_inventory_summary(self) -> dict:
        """Get biobank inventory summary"""
        # Total samples by type
        sample_counts = self.db.query(
            BiobankSample.sample_type,
            func.count(BiobankSample.id)
        ).filter(
            BiobankSample.status == SampleStatus.AVAILABLE
        ).group_by(BiobankSample.sample_type).all()
        
        # Tank utilization
        tanks = await self.list_tanks()
        tank_summary = []
        for tank in tanks:
            locations = await self.list_locations(tank.id)
            total_capacity = sum(loc.max_samples for loc in locations)
            used_capacity = sum(loc.current_samples for loc in locations)
            
            tank_summary.append({
                "tank_code": tank.tank_code,
                "tank_type": tank.tank_type.value,
                "status": tank.status.value,
                "total_capacity": total_capacity,
                "used_capacity": used_capacity,
                "utilization_percentage": round((used_capacity / total_capacity * 100) if total_capacity > 0 else 0, 2)
            })
        
        return {
            "total_samples": sum(count for _, count in sample_counts),
            "samples_by_type": dict(sample_counts),
            "tank_utilization": tank_summary,
            "summary_date": datetime.utcnow().isoformat()
        }
    
    async def get_sample_distribution(self, group_by: str) -> dict:
        """Get sample distribution analytics"""
        if group_by == "sample_type":
            distribution = self.db.query(
                BiobankSample.sample_type,
                func.count(BiobankSample.id)
            ).filter(
                BiobankSample.status == SampleStatus.AVAILABLE
            ).group_by(BiobankSample.sample_type).all()
        
        elif group_by == "species":
            from app.models.animal import Animal, Species
            distribution = self.db.query(
                Species.name,
                func.count(BiobankSample.id)
            ).join(Animal).join(BiobankSample).filter(
                BiobankSample.status == SampleStatus.AVAILABLE
            ).group_by(Species.name).all()
        
        elif group_by == "tank":
            distribution = self.db.query(
                StorageTank.tank_code,
                func.count(BiobankSample.id)
            ).join(BiobankSample).filter(
                BiobankSample.status == SampleStatus.AVAILABLE
            ).group_by(StorageTank.tank_code).all()
        
        elif group_by == "status":
            distribution = self.db.query(
                BiobankSample.status,
                func.count(BiobankSample.id)
            ).group_by(BiobankSample.status).all()
        
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid group_by parameter: {group_by}"
            )
        
        total = sum(count for _, count in distribution)
        
        return {
            "group_by": group_by,
            "distribution": [
                {
                    "category": str(category),
                    "count": count,
                    "percentage": round(count / total * 100, 2) if total > 0 else 0
                }
                for category, count in distribution
            ],
            "total": total
        }
    
    async def get_storage_utilization(self) -> dict:
        """Get storage utilization metrics"""
        tanks = await self.list_tanks(status=TankStatus.OPERATIONAL.value)
        
        utilization_data = []
        total_capacity = 0
        total_used = 0
        
        for tank in tanks:
            locations = await self.list_locations(tank.id)
            tank_capacity = sum(loc.max_samples for loc in locations)
            tank_used = sum(loc.current_samples for loc in locations)
            
            total_capacity += tank_capacity
            total_used += tank_used
            
            utilization_data.append({
                "tank_id": tank.id,
                "tank_code": tank.tank_code,
                "tank_type": tank.tank_type.value,
                "capacity": tank_capacity,
                "used": tank_used,
                "available": tank_capacity - tank_used,
                "utilization_percentage": round((tank_used / tank_capacity * 100) if tank_capacity > 0 else 0, 2),
                "locations": len(locations),
                "occupied_locations": sum(1 for loc in locations if loc.is_occupied)
            })
        
        return {
            "total_capacity": total_capacity,
            "total_used": total_used,
            "total_available": total_capacity - total_used,
            "overall_utilization_percentage": round((total_used / total_capacity * 100) if total_capacity > 0 else 0, 2),
            "tank_utilization": utilization_data,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    # Alerts and Notifications
    async def get_temperature_alerts(
        self,
        tank_id: Optional[int] = None,
        severity: Optional[str] = None,
        unresolved_only: bool = True
    ) -> List[TankAlert]:
        """Get temperature alerts"""
        query = self.db.query(TankAlert).options(joinedload(TankAlert.tank))
        
        if tank_id:
            query = query.filter(TankAlert.tank_id == tank_id)
        
        if severity:
            query = query.filter(TankAlert.severity == severity)
        
        if unresolved_only:
            query = query.filter(TankAlert.is_resolved == False)
        
        query = query.filter(
            TankAlert.alert_type.in_(['TEMPERATURE_DEVIATION', 'TEMPERATURE_HIGH', 'TEMPERATURE_LOW'])
        )
        
        return query.order_by(TankAlert.created_at.desc()).all()
    
    async def resolve_alert(self, alert_id: int, resolution_notes: str, resolved_by_id: int) -> TankAlert:
        """Resolve an alert"""
        alert = self.db.query(TankAlert).filter(TankAlert.id == alert_id).first()
        if not alert:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Alert not found"
            )
        
        if alert.is_resolved:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Alert is already resolved"
            )
        
        alert.is_resolved = True
        alert.resolved_by_id = resolved_by_id
        alert.resolved_at = datetime.utcnow()
        alert.resolution_notes = resolution_notes
        
        self.db.commit()
        self.db.refresh(alert)
        return alert
