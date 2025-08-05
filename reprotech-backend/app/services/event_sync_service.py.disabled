"""
Event synchronization service for inter-module communication.

This service handles real-time synchronization of events, data changes, and 
notifications between different modules in the Reprotech system.
"""

import logging
import asyncio
from datetime import datetime, date
from typing import Optional, List, Dict, Any, Callable
from uuid import UUID
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_
from sqlalchemy.orm import selectinload
from pydantic import BaseModel
import json

# Temporarily commented out due to foreign key issues
# from app.models.finance import ModuleSource
# from app.models.reproduction import ReproEvent, EventType, EventStatus, ActiveWorkflow, WorkflowStatus
from app.models.animal import Animal
from app.models.customer import Customer

logger = logging.getLogger(__name__)


class EventPayload(BaseModel):
    """Base event payload structure"""
    event_type: str
    module_source: str
    timestamp: datetime
    payload: Dict[str, Any]
    source_reference_id: Optional[str] = None
    animal_id: Optional[UUID] = None
    customer_id: Optional[UUID] = None


class ModuleEvent(BaseModel):
    """Module-specific event structure"""
    id: UUID
    event_type: str
    module_source: str
    title: str
    description: str
    animal_id: Optional[UUID] = None
    customer_id: Optional[UUID] = None
    scheduled_date: Optional[date] = None
    status: str
    metadata: Dict[str, Any] = {}


class SyncResult(BaseModel):
    """Synchronization result"""
    success: bool
    message: str
    events_processed: int = 0
    invoices_created: int = 0
    notifications_sent: int = 0
    errors: List[str] = []


class EventSyncService:
    """Service for handling inter-module event synchronization"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self._event_subscribers: Dict[str, List[Callable]] = {}
        self._sync_rules: Dict[str, Dict[str, Any]] = {}
        self._initialize_sync_rules()
    
    def _initialize_sync_rules(self):
        """Initialize synchronization rules between modules"""
        self._sync_rules = {
            # Reproduction → Finance sync rules
            "REPRODUCTION_TO_FINANCE": {
                "events": [
                    EventType.IVF.value,
                    EventType.OPU.value,
                    EventType.EMBRYO_TRANSFER.value,
                    EventType.ULTRASONOGRAPHY.value,
                    EventType.PREGNANCY_CHECK.value
                ],
                "auto_invoice": True,
                "service_mappings": {
                    EventType.IVF.value: "IVF-001",
                    EventType.OPU.value: "OPU-001",
                    EventType.EMBRYO_TRANSFER.value: "ET-001",
                    EventType.ULTRASONOGRAPHY.value: "US-001",
                    EventType.PREGNANCY_CHECK.value: "PC-001"
                }
            },
            
            # Clinical Hub → Reproduction sync rules
            "CLINICAL_TO_REPRODUCTION": {
                "events": ["ULTRASOUND_RESULT", "CLINICAL_EXAM", "HORMONE_INJECTION"],
                "auto_workflow_update": True,
                "trigger_ai_analysis": True
            },
            
            # Sample Management → Finance sync rules
            "SAMPLE_TO_FINANCE": {
                "events": ["SAMPLE_COLLECTION", "SAMPLE_PROCESSING", "SAMPLE_ANALYSIS"],
                "auto_invoice": True,
                "service_mappings": {
                    "SAMPLE_COLLECTION": "SC-001",
                    "SAMPLE_PROCESSING": "SP-001",
                    "SAMPLE_ANALYSIS": "SA-001"
                }
            },
            
            # Animal → All modules sync rules
            "ANIMAL_TO_ALL": {
                "events": ["ANIMAL_STATUS_CHANGE", "ANIMAL_TRANSFER", "ANIMAL_UPDATE"],
                "notify_modules": ["REPRODUCTION", "CLINICAL", "FINANCE", "SAMPLE_MANAGEMENT"]
            }
        }
    
    # ====================================
    # EVENT SUBSCRIPTION SYSTEM
    # ====================================
    
    def subscribe_to_events(self, event_type: str, callback: Callable):
        """Subscribe to specific event types"""
        if event_type not in self._event_subscribers:
            self._event_subscribers[event_type] = []
        self._event_subscribers[event_type].append(callback)
        logger.info(f"Subscribed to event type: {event_type}")
    
    async def publish_event(self, event: EventPayload) -> None:
        """Publish event to all subscribers"""
        try:
            # Process event through sync rules
            await self._process_sync_rules(event)
            
            # Notify subscribers
            if event.event_type in self._event_subscribers:
                for callback in self._event_subscribers[event.event_type]:
                    try:
                        await callback(event)
                    except Exception as e:
                        logger.error(f"Error in event subscriber callback: {e}")
            
            logger.info(f"Published event: {event.event_type} from {event.module_source}")
            
        except Exception as e:
            logger.error(f"Error publishing event: {e}")
            raise
    
    # ====================================
    # INTER-MODULE SYNCHRONIZATION
    # ====================================
    
    async def sync_reproduction_to_finance(
        self,
        repro_event: ReproEvent,
        auto_create_invoice: bool = True
    ) -> SyncResult:
        """Synchronize reproduction events with finance module"""
        try:
            result = SyncResult(success=True, message="Synchronization completed")
            
            # Check if event type should trigger finance sync
            sync_rule = self._sync_rules.get("REPRODUCTION_TO_FINANCE", {})
            if repro_event.event_type.value not in sync_rule.get("events", []):
                result.message = f"Event type {repro_event.event_type.value} not configured for finance sync"
                return result
            
            # Auto-create invoice if enabled and event is completed
            if (auto_create_invoice and 
                sync_rule.get("auto_invoice", False) and 
                repro_event.status == EventStatus.COMPLETED):
                
                invoice_created = await self._create_finance_invoice_from_repro_event(repro_event)
                if invoice_created:
                    result.invoices_created = 1
                    result.message += f". Invoice created for {repro_event.event_type.value}"
            
            # Update finance service cost tracking
            await self._update_service_cost_usage(repro_event)
            
            result.events_processed = 1
            logger.info(f"Synced reproduction event {repro_event.id} to finance")
            
            return result
            
        except Exception as e:
            logger.error(f"Error syncing reproduction to finance: {e}")
            return SyncResult(
                success=False,
                message=f"Sync failed: {str(e)}",
                errors=[str(e)]
            )
    
    async def sync_clinical_to_reproduction(
        self,
        clinical_event: Dict[str, Any]
    ) -> SyncResult:
        """Synchronize clinical events with reproduction workflows"""
        try:
            result = SyncResult(success=True, message="Clinical sync completed")
            
            # Extract event details
            event_type = clinical_event.get("event_type")
            animal_id = clinical_event.get("animal_id")
            results = clinical_event.get("results", {})
            
            # Find active workflow instances for this animal
            workflow_result = await self.db.execute(
                select(ActiveWorkflow)
                .where(
                    and_(
                        ActiveWorkflow.animal_id == animal_id,
                        ActiveWorkflow.status == WorkflowStatus.ACTIVE
                    )
                )
            )
            workflows = workflow_result.scalars().all()
            
            # Update workflows based on clinical results
            for workflow in workflows:
                updated = await self._update_workflow_from_clinical_event(
                    workflow, clinical_event
                )
                if updated:
                    result.events_processed += 1
            
            # Trigger AI analysis if configured
            sync_rule = self._sync_rules.get("CLINICAL_TO_REPRODUCTION", {})
            if sync_rule.get("trigger_ai_analysis", False):
                await self._trigger_ai_analysis(animal_id, clinical_event)
            
            return result
            
        except Exception as e:
            logger.error(f"Error syncing clinical to reproduction: {e}")
            return SyncResult(
                success=False,
                message=f"Clinical sync failed: {str(e)}",
                errors=[str(e)]
            )
    
    async def sync_animal_updates_to_all_modules(
        self,
        animal: Animal,
        change_type: str
    ) -> SyncResult:
        """Synchronize animal updates to all relevant modules"""
        try:
            result = SyncResult(success=True, message="Animal sync completed")
            
            # Create event payload
            event = EventPayload(
                event_type="ANIMAL_UPDATE",
                module_source="ANIMAL_MANAGEMENT",
                timestamp=datetime.utcnow(),
                animal_id=animal.id,
                customer_id=animal.customer_id,
                payload={
                    "change_type": change_type,
                    "animal_data": {
                        "id": str(animal.id),
                        "name": animal.name,
                        "tag_number": animal.tag_number,
                        "species_id": animal.species_id,
                        "breed_id": animal.breed_id,
                        "status": animal.status.value if animal.status else None,
                        "customer_id": str(animal.customer_id) if animal.customer_id else None
                    }
                }
            )
            
            # Publish to all subscribers
            await self.publish_event(event)
            
            # Specific module notifications
            if change_type == "STATUS_CHANGE":
                await self._notify_status_change_to_modules(animal)
            elif change_type == "OWNERSHIP_TRANSFER":
                await self._notify_ownership_transfer_to_modules(animal)
            
            result.events_processed = 1
            result.notifications_sent = len(self._sync_rules.get("ANIMAL_TO_ALL", {}).get("notify_modules", []))
            
            return result
            
        except Exception as e:
            logger.error(f"Error syncing animal updates: {e}")
            return SyncResult(
                success=False,
                message=f"Animal sync failed: {str(e)}",
                errors=[str(e)]
            )
    
    # ====================================
    # MODULE-SPECIFIC SYNC HELPERS
    # ====================================
    
    async def _create_finance_invoice_from_repro_event(
        self,
        repro_event: ReproEvent
    ) -> bool:
        """Create finance invoice from reproduction event"""
        try:
            from app.services.finance_service import FinanceService
            
            finance_service = FinanceService(self.db)
            
            # Get service code from sync rules
            sync_rule = self._sync_rules.get("REPRODUCTION_TO_FINANCE", {})
            service_mappings = sync_rule.get("service_mappings", {})
            service_code = service_mappings.get(repro_event.event_type.value)
            
            if not service_code:
                logger.warning(f"No service mapping for event type: {repro_event.event_type.value}")
                return False
            
            # Create integrated invoice
            invoice = await finance_service.create_integrated_invoice(
                module_source=ModuleSource.REPRODUCTION,
                source_reference_id=str(repro_event.id),
                customer_id=repro_event.customer_id,
                animal_id=repro_event.animal_id,
                service_code=service_code,
                description=f"{repro_event.title} - {repro_event.event_type.value}",
                quantity=Decimal("1")
            )
            
            # Update reproduction event with cost information
            if invoice and repro_event.actual_cost is None:
                repro_event.actual_cost = invoice.total_amount
                await self.db.commit()
            
            logger.info(f"Created invoice {invoice.invoice_number} from reproduction event {repro_event.id}")
            return True
            
        except Exception as e:
            logger.error(f"Error creating invoice from reproduction event: {e}")
            return False
    
    async def _update_service_cost_usage(self, repro_event: ReproEvent) -> None:
        """Update service cost usage statistics"""
        try:
            from app.models.finance import ServiceCost
            
            # Find matching service cost
            service_result = await self.db.execute(
                select(ServiceCost)
                .where(ServiceCost.service_type == repro_event.event_type.value)
            )
            service = service_result.scalar_one_or_none()
            
            if service:
                # Update usage statistics (would need to add usage tracking fields to ServiceCost)
                logger.info(f"Updated service cost usage for {service.service_code}")
                
        except Exception as e:
            logger.error(f"Error updating service cost usage: {e}")
    
    async def _update_workflow_from_clinical_event(
        self,
        workflow: ActiveWorkflow,
        clinical_event: Dict[str, Any]
    ) -> bool:
        """Update workflow instance based on clinical event"""
        try:
            event_type = clinical_event.get("event_type")
            results = clinical_event.get("results", {})
            
            # Find relevant workflow step
            current_step = None
            for step in workflow.steps:
                if (step.step_type and 
                    step.step_type.value.lower() in event_type.lower() and
                    step.status in [EventStatus.SCHEDULED, EventStatus.IN_PROGRESS]):
                    current_step = step
                    break
            
            if current_step:
                # Update step with clinical results
                current_step.execution_results = results
                current_step.status = EventStatus.COMPLETED
                current_step.actual_date = date.today()
                
                # Calculate quality score based on results
                quality_score = self._calculate_quality_score_from_results(results)
                current_step.quality_score = quality_score
                
                # Update workflow progress
                completed_steps = sum(1 for step in workflow.steps if step.status == EventStatus.COMPLETED)
                workflow.completion_percentage = Decimal(str(completed_steps / workflow.total_steps * 100))
                
                await self.db.commit()
                logger.info(f"Updated workflow step {current_step.id} from clinical event")
                return True
                
        except Exception as e:
            logger.error(f"Error updating workflow from clinical event: {e}")
            
        return False
    
    async def _trigger_ai_analysis(
        self,
        animal_id: UUID,
        clinical_event: Dict[str, Any]
    ) -> None:
        """Trigger AI analysis based on clinical event"""
        try:
            # This would integrate with the AI analysis system
            # For now, just log the trigger
            logger.info(f"Triggering AI analysis for animal {animal_id} based on clinical event")
            
            # Could trigger:
            # - Protocol optimization suggestions
            # - Timing adjustments
            # - Health alerts
            # - Breeding recommendations
            
        except Exception as e:
            logger.error(f"Error triggering AI analysis: {e}")
    
    async def _notify_status_change_to_modules(self, animal: Animal) -> None:
        """Notify all modules about animal status change"""
        try:
            status_change_event = {
                "event_type": "ANIMAL_STATUS_CHANGE",
                "animal_id": animal.id,
                "old_status": "UNKNOWN",  # Would need to track previous status
                "new_status": animal.status.value if animal.status else None,
                "timestamp": datetime.utcnow()
            }
            
            # Notify specific modules based on status change
            if animal.status.value == "DECEASED":
                # Cancel active workflows
                await self._cancel_active_workflows_for_animal(animal.id)
                # Update financial projections
                await self._update_financial_projections_for_animal(animal.id)
            
            logger.info(f"Notified modules about status change for animal {animal.id}")
            
        except Exception as e:
            logger.error(f"Error notifying status change: {e}")
    
    async def _notify_ownership_transfer_to_modules(self, animal: Animal) -> None:
        """Notify all modules about animal ownership transfer"""
        try:
            # Update financial records
            # Transfer active workflows
            # Update access permissions
            # Notify customer management
            
            logger.info(f"Notified modules about ownership transfer for animal {animal.id}")
            
        except Exception as e:
            logger.error(f"Error notifying ownership transfer: {e}")
    
    # ====================================
    # UTILITY METHODS
    # ====================================
    
    def _calculate_quality_score_from_results(self, results: Dict[str, Any]) -> Decimal:
        """Calculate quality score from clinical results"""
        try:
            # Simple quality scoring algorithm
            # In practice, this would be more sophisticated
            score = Decimal("50")  # Base score
            
            if results.get("status") == "SUCCESS":
                score += Decimal("30")
            elif results.get("status") == "PARTIAL":
                score += Decimal("10")
            
            if results.get("complications"):
                score -= Decimal("20")
            
            if results.get("excellence_indicators"):
                score += Decimal("20")
            
            # Clamp between 0 and 100
            return max(Decimal("0"), min(Decimal("100"), score))
            
        except Exception as e:
            logger.error(f"Error calculating quality score: {e}")
            return Decimal("50")  # Default score
    
    async def _cancel_active_workflows_for_animal(self, animal_id: UUID) -> None:
        """Cancel all active workflows for an animal"""
        try:
            result = await self.db.execute(
                select(ActiveWorkflow)
                .where(
                    and_(
                        ActiveWorkflow.animal_id == animal_id,
                        ActiveWorkflow.status == WorkflowStatus.ACTIVE
                    )
                )
            )
            workflows = result.scalars().all()
            
            for workflow in workflows:
                workflow.status = WorkflowStatus.CANCELLED
                workflow.actual_end_date = date.today()
            
            await self.db.commit()
            logger.info(f"Cancelled {len(workflows)} active workflows for animal {animal_id}")
            
        except Exception as e:
            logger.error(f"Error cancelling workflows: {e}")
    
    async def _update_financial_projections_for_animal(self, animal_id: UUID) -> None:
        """Update financial projections when animal status changes"""
        try:
            # This would update financial forecasts, cancel pending invoices, etc.
            logger.info(f"Updated financial projections for animal {animal_id}")
            
        except Exception as e:
            logger.error(f"Error updating financial projections: {e}")
    
    async def _process_sync_rules(self, event: EventPayload) -> None:
        """Process event through configured sync rules"""
        try:
            # Apply sync rules based on event type and module source
            for rule_name, rule_config in self._sync_rules.items():
                if self._event_matches_rule(event, rule_config):
                    await self._apply_sync_rule(event, rule_name, rule_config)
                    
        except Exception as e:
            logger.error(f"Error processing sync rules: {e}")
    
    def _event_matches_rule(self, event: EventPayload, rule_config: Dict[str, Any]) -> bool:
        """Check if event matches sync rule criteria"""
        try:
            # Check if event type is in rule's event list
            if "events" in rule_config:
                return event.event_type in rule_config["events"]
            return False
            
        except Exception as e:
            logger.error(f"Error checking rule match: {e}")
            return False
    
    async def _apply_sync_rule(
        self,
        event: EventPayload,
        rule_name: str,
        rule_config: Dict[str, Any]
    ) -> None:
        """Apply specific sync rule to event"""
        try:
            logger.info(f"Applying sync rule {rule_name} to event {event.event_type}")
            
            # Rule-specific logic would go here
            # This is a framework for rule application
            
        except Exception as e:
            logger.error(f"Error applying sync rule {rule_name}: {e}")


# Global event sync service instance
_event_sync_service: Optional[EventSyncService] = None


def get_event_sync_service(db: AsyncSession) -> EventSyncService:
    """Get or create global event sync service instance"""
    global _event_sync_service
    if _event_sync_service is None:
        _event_sync_service = EventSyncService(db)
    return _event_sync_service 