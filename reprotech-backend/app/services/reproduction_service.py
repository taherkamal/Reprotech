"""
Reproduction Hub Service - Business logic for workflow management and reproductive tracking.
"""

from datetime import datetime, date, timedelta
from typing import List, Optional, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, desc, func, text
from sqlalchemy.orm import selectinload

from app.models.reproduction import (
    ReproEvent, AISuggestion, WorkflowTemplate, ActiveWorkflow,
    DailyInjection, NextDayExam, UltrasoundSummary, ScheduledEvent,
    EventType, EventStatus, Priority, WorkflowStatus, SuggestionStatus,
    AnimalRole, BreedingReadiness
)
from app.models.animal import Animal
from app.schemas.reproduction import (
    ReproEventCreate, ReproEventUpdate, ReproEventFilter,
    AISuggestionCreate, AISuggestionUpdate, AISuggestionFilter,
    WorkflowTemplateCreate, WorkflowTemplateUpdate,
    ActiveWorkflowCreate, ActiveWorkflowUpdate, WorkflowFilter,
    DailyInjectionCreate, DailyInjectionUpdate,
    NextDayExamCreate, NextDayExamUpdate,
    UltrasoundSummaryCreate, UltrasoundSummaryUpdate,
    ScheduledEventCreate, ScheduledEventUpdate,
    BulkWorkflowAssignment, ReproductionDashboard,
    AnimalReproductiveSummary, DailyOperationsOverview,
    WorkflowTemplateStats
)


class ReproductionService:
    """Service for managing reproduction hub operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    # =====================================
    # REPRO EVENT MANAGEMENT
    # =====================================

    async def create_repro_event(self, event_data: ReproEventCreate) -> ReproEvent:
        """Create a new reproductive event"""
        event = ReproEvent(**event_data.model_dump())
        self.db.add(event)
        await self.db.commit()
        await self.db.refresh(event)
        return event

    async def get_repro_events(
        self, 
        filters: Optional[ReproEventFilter] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[ReproEvent]:
        """Get reproductive events with filtering"""
        query = select(ReproEvent).options(selectinload(ReproEvent.animal))
        
        if filters:
            if filters.animal_id:
                query = query.where(ReproEvent.animal_id == filters.animal_id)
            if filters.event_type:
                query = query.where(ReproEvent.event_type == filters.event_type)
            if filters.status:
                query = query.where(ReproEvent.status == filters.status)
            if filters.date_from:
                query = query.where(ReproEvent.scheduled_date >= filters.date_from)
            if filters.date_to:
                query = query.where(ReproEvent.scheduled_date <= filters.date_to)
            if filters.technician_id:
                query = query.where(ReproEvent.assigned_technician_id == filters.technician_id)
            if filters.source_module:
                query = query.where(ReproEvent.source_module == filters.source_module)
            if hasattr(filters, 'workflow_id') and filters.workflow_id:
                # Note: workflow_id is not in current DB schema, skip for now
                pass
        
        query = query.order_by(desc(ReproEvent.scheduled_date)).offset(skip).limit(limit)
        result = await self.db.execute(query)
        return result.scalars().all()

    async def get_repro_event(self, event_id: str) -> Optional[ReproEvent]:
        """Get a specific reproductive event"""
        query = select(ReproEvent).options(selectinload(ReproEvent.animal)).where(ReproEvent.id == event_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def update_repro_event(self, event_id: str, event_data: ReproEventUpdate) -> Optional[ReproEvent]:
        """Update a reproductive event"""
        event = await self.get_repro_event(event_id)
        if not event:
            return None
        
        update_data = event_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(event, field, value)
        
        event.updated_at = datetime.utcnow()
        await self.db.commit()
        await self.db.refresh(event)
        return event

    async def delete_repro_event(self, event_id: str) -> bool:
        """Delete a reproductive event"""
        event = await self.get_repro_event(event_id)
        if not event:
            return False
        
        await self.db.delete(event)
        await self.db.commit()
        return True

    # =====================================
    # AI SUGGESTION MANAGEMENT
    # =====================================

    async def create_ai_suggestion(self, suggestion_data: AISuggestionCreate) -> AISuggestion:
        """Create a new AI suggestion"""
        suggestion = AISuggestion(**suggestion_data.model_dump())
        self.db.add(suggestion)
        await self.db.commit()
        await self.db.refresh(suggestion)
        return suggestion

    async def get_ai_suggestions(
        self, 
        filters: Optional[AISuggestionFilter] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[AISuggestion]:
        """Get AI suggestions with filtering"""
        query = select(AISuggestion).options(selectinload(AISuggestion.animal))
        
        if filters:
            if filters.animal_id:
                query = query.where(AISuggestion.animal_id == filters.animal_id)
            if filters.status:
                query = query.where(AISuggestion.status == filters.status)
            if filters.date_from:
                query = query.where(AISuggestion.date >= filters.date_from)
            if filters.date_to:
                query = query.where(AISuggestion.date <= filters.date_to)
            if filters.confidence_threshold:
                query = query.where(AISuggestion.confidence_level >= filters.confidence_threshold)
            if filters.role:
                query = query.where(AISuggestion.role_at_time == filters.role)
        
        query = query.order_by(desc(AISuggestion.date)).offset(skip).limit(limit)
        result = await self.db.execute(query)
        return result.scalars().all()

    async def get_ai_suggestion(self, suggestion_id: str) -> Optional[AISuggestion]:
        """Get a specific AI suggestion"""
        query = select(AISuggestion).options(selectinload(AISuggestion.animal)).where(AISuggestion.id == suggestion_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def update_ai_suggestion(self, suggestion_id: str, suggestion_data: AISuggestionUpdate) -> Optional[AISuggestion]:
        """Update an AI suggestion"""
        suggestion = await self.get_ai_suggestion(suggestion_id)
        if not suggestion:
            return None
        
        update_data = suggestion_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(suggestion, field, value)
        
        suggestion.updated_at = datetime.utcnow()
        await self.db.commit()
        await self.db.refresh(suggestion)
        return suggestion

    async def get_pending_suggestions_for_animal(self, animal_id: str) -> List[AISuggestion]:
        """Get pending AI suggestions for a specific animal"""
        query = select(AISuggestion).where(
            and_(
                AISuggestion.animal_id == animal_id,
                AISuggestion.status == SuggestionStatus.PENDING
            )
        ).order_by(desc(AISuggestion.confidence_level))
        
        result = await self.db.execute(query)
        return result.scalars().all()

    # =====================================
    # WORKFLOW TEMPLATE MANAGEMENT
    # =====================================

    async def create_workflow_template(self, template_data: WorkflowTemplateCreate) -> WorkflowTemplate:
        """Create a new workflow template"""
        template = WorkflowTemplate(**template_data.model_dump())
        self.db.add(template)
        await self.db.commit()
        await self.db.refresh(template)
        return template

    async def get_workflow_templates(
        self, 
        category: Optional[str] = None,
        species: Optional[str] = None,
        is_active: bool = True,
        skip: int = 0,
        limit: int = 100
    ) -> List[WorkflowTemplate]:
        """Get workflow templates with filtering"""
        query = select(WorkflowTemplate)
        
        if category:
            query = query.where(WorkflowTemplate.category == category)
        if species:
            query = query.where(WorkflowTemplate.species.contains([species]))
        if is_active is not None:
            query = query.where(WorkflowTemplate.is_active == is_active)
        
        query = query.order_by(WorkflowTemplate.name).offset(skip).limit(limit)
        result = await self.db.execute(query)
        return result.scalars().all()

    async def get_workflow_template(self, template_id: str) -> Optional[WorkflowTemplate]:
        """Get a specific workflow template"""
        query = select(WorkflowTemplate).where(WorkflowTemplate.id == template_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def update_workflow_template(self, template_id: str, template_data: WorkflowTemplateUpdate) -> Optional[WorkflowTemplate]:
        """Update a workflow template"""
        template = await self.get_workflow_template(template_id)
        if not template:
            return None
        
        update_data = template_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(template, field, value)
        
        template.updated_at = datetime.utcnow()
        await self.db.commit()
        await self.db.refresh(template)
        return template

    async def delete_workflow_template(self, template_id: str) -> bool:
        """Delete a workflow template"""
        template = await self.get_workflow_template(template_id)
        if not template:
            return False
        
        await self.db.delete(template)
        await self.db.commit()
        return True

    # =====================================
    # ACTIVE WORKFLOW MANAGEMENT
    # =====================================

    async def create_active_workflow(self, workflow_data: ActiveWorkflowCreate) -> ActiveWorkflow:
        """Create a new active workflow"""
        workflow = ActiveWorkflow(**workflow_data.model_dump())
        self.db.add(workflow)
        await self.db.commit()
        await self.db.refresh(workflow)
        return workflow

    async def get_active_workflows(
        self, 
        filters: Optional[WorkflowFilter] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[ActiveWorkflow]:
        """Get active workflows with filtering"""
        query = select(ActiveWorkflow).options(
            selectinload(ActiveWorkflow.template),
            selectinload(ActiveWorkflow.animal)
        )
        
        if filters:
            if filters.template_id:
                query = query.where(ActiveWorkflow.template_id == filters.template_id)
            if filters.animal_id:
                query = query.where(ActiveWorkflow.animal_id == filters.animal_id)
            if filters.status:
                query = query.where(ActiveWorkflow.status == filters.status)
            if filters.assigned_vet:
                query = query.where(ActiveWorkflow.assigned_vet == filters.assigned_vet)
            if filters.priority:
                query = query.where(ActiveWorkflow.priority == filters.priority)
        
        query = query.order_by(desc(ActiveWorkflow.last_activity_at)).offset(skip).limit(limit)
        result = await self.db.execute(query)
        return result.scalars().all()

    async def get_active_workflow(self, workflow_id: str) -> Optional[ActiveWorkflow]:
        """Get a specific active workflow"""
        query = select(ActiveWorkflow).options(
            selectinload(ActiveWorkflow.template),
            selectinload(ActiveWorkflow.animal),
            selectinload(ActiveWorkflow.events),
            selectinload(ActiveWorkflow.injections),
            selectinload(ActiveWorkflow.exams)
        ).where(ActiveWorkflow.id == workflow_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def update_active_workflow(self, workflow_id: str, workflow_data: ActiveWorkflowUpdate) -> Optional[ActiveWorkflow]:
        """Update an active workflow"""
        workflow = await self.get_active_workflow(workflow_id)
        if not workflow:
            return None
        
        update_data = workflow_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(workflow, field, value)
        
        workflow.last_activity_at = datetime.utcnow()
        workflow.updated_at = datetime.utcnow()
        await self.db.commit()
        await self.db.refresh(workflow)
        return workflow

    async def assign_workflow_to_animals(self, assignment: BulkWorkflowAssignment) -> List[ActiveWorkflow]:
        """Assign a workflow template to multiple animals"""
        template = await self.get_workflow_template(assignment.template_id)
        if not template:
            raise ValueError("Workflow template not found")
        
        workflows = []
        start_date = assignment.start_date or datetime.utcnow()
        
        for animal_id in assignment.animal_ids:
            # Check if animal already has an active workflow
            existing_query = select(ActiveWorkflow).where(
                and_(
                    ActiveWorkflow.animal_id == animal_id,
                    ActiveWorkflow.status == WorkflowStatus.ACTIVE
                )
            )
            existing_result = await self.db.execute(existing_query)
            existing_workflow = existing_result.scalar_one_or_none()
            
            if existing_workflow:
                continue  # Skip animals with active workflows
            
            # Create new workflow instance
            workflow_data = ActiveWorkflowCreate(
                template_id=assignment.template_id,
                animal_id=animal_id,
                current_step_id=template.steps[0]["id"] if template.steps else "step_1",
                current_step_name=template.steps[0]["name"] if template.steps else "Initial Step",
                step_number=1,
                total_steps=len(template.steps) if template.steps else 1,
                started_at=start_date,
                assigned_vet=assignment.assigned_vet,
                priority=assignment.priority,
                custom_parameters=assignment.custom_parameters or {}
            )
            
            workflow = await self.create_active_workflow(workflow_data)
            workflows.append(workflow)
        
        return workflows

    # =====================================
    # INJECTION MANAGEMENT
    # =====================================

    async def create_daily_injection(self, injection_data: DailyInjectionCreate) -> DailyInjection:
        """Create a new daily injection record"""
        injection = DailyInjection(**injection_data.model_dump())
        self.db.add(injection)
        await self.db.commit()
        await self.db.refresh(injection)
        return injection

    async def get_daily_injections(
        self, 
        animal_id: Optional[str] = None,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        status: Optional[EventStatus] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[DailyInjection]:
        """Get daily injections with filtering"""
        query = select(DailyInjection).options(selectinload(DailyInjection.animal))
        
        if animal_id:
            query = query.where(DailyInjection.animal_id == animal_id)
        if date_from:
            query = query.where(DailyInjection.injection_date >= date_from)
        if date_to:
            query = query.where(DailyInjection.injection_date <= date_to)
        if status:
            query = query.where(DailyInjection.status == status)
        
        query = query.order_by(desc(DailyInjection.injection_date)).offset(skip).limit(limit)
        result = await self.db.execute(query)
        return result.scalars().all()

    async def get_todays_injections(self, target_date: Optional[date] = None) -> List[DailyInjection]:
        """Get all injections scheduled for a specific date"""
        if not target_date:
            target_date = date.today()
        
        start_datetime = datetime.combine(target_date, datetime.min.time())
        end_datetime = datetime.combine(target_date, datetime.max.time())
        
        query = select(DailyInjection).options(selectinload(DailyInjection.animal)).where(
            and_(
                DailyInjection.injection_date >= start_datetime,
                DailyInjection.injection_date <= end_datetime
            )
        ).order_by(DailyInjection.injection_date)
        
        result = await self.db.execute(query)
        return result.scalars().all()

    # =====================================
    # EXAM MANAGEMENT
    # =====================================

    async def create_next_day_exam(self, exam_data: NextDayExamCreate) -> NextDayExam:
        """Create a new next day examination"""
        exam = NextDayExam(**exam_data.model_dump())
        self.db.add(exam)
        await self.db.commit()
        await self.db.refresh(exam)
        return exam

    async def get_next_day_exams(
        self, 
        target_date: Optional[date] = None,
        assigned_vet: Optional[str] = None,
        status: Optional[EventStatus] = None
    ) -> List[NextDayExam]:
        """Get next day examinations"""
        if not target_date:
            target_date = date.today() + timedelta(days=1)
        
        start_datetime = datetime.combine(target_date, datetime.min.time())
        end_datetime = datetime.combine(target_date, datetime.max.time())
        
        query = select(NextDayExam).options(selectinload(NextDayExam.animal)).where(
            and_(
                NextDayExam.scheduled_time >= start_datetime,
                NextDayExam.scheduled_time <= end_datetime
            )
        )
        
        if assigned_vet:
            query = query.where(NextDayExam.assigned_vet == assigned_vet)
        if status:
            query = query.where(NextDayExam.status == status)
        
        query = query.order_by(NextDayExam.scheduled_time)
        result = await self.db.execute(query)
        return result.scalars().all()

    # =====================================
    # ULTRASOUND MANAGEMENT
    # =====================================

    async def create_ultrasound_summary(self, ultrasound_data: UltrasoundSummaryCreate) -> UltrasoundSummary:
        """Create a new ultrasound summary"""
        ultrasound = UltrasoundSummary(**ultrasound_data.model_dump())
        self.db.add(ultrasound)
        await self.db.commit()
        await self.db.refresh(ultrasound)
        return ultrasound

    async def get_latest_ultrasound_for_animal(self, animal_id: str) -> Optional[UltrasoundSummary]:
        """Get the latest ultrasound summary for an animal"""
        query = select(UltrasoundSummary).where(
            UltrasoundSummary.animal_id == animal_id
        ).order_by(desc(UltrasoundSummary.exam_date)).limit(1)
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    # =====================================
    # DASHBOARD AND ANALYTICS
    # =====================================

    async def get_reproduction_dashboard(self) -> ReproductionDashboard:
        """Get reproduction hub dashboard data"""
        # Get counts for various metrics
        active_workflows_query = select(func.count(ActiveWorkflow.id)).where(
            ActiveWorkflow.status == WorkflowStatus.ACTIVE
        )
        active_workflows_result = await self.db.execute(active_workflows_query)
        active_workflows = active_workflows_result.scalar() or 0
        
        # Get pending injections for today
        today_start = datetime.combine(date.today(), datetime.min.time())
        today_end = datetime.combine(date.today(), datetime.max.time())
        
        pending_injections_query = select(func.count(DailyInjection.id)).where(
            and_(
                DailyInjection.injection_date >= today_start,
                DailyInjection.injection_date <= today_end,
                DailyInjection.status == EventStatus.SCHEDULED
            )
        )
        pending_injections_result = await self.db.execute(pending_injections_query)
        pending_injections = pending_injections_result.scalar() or 0
        
        # Get scheduled exams for tomorrow
        tomorrow_start = datetime.combine(date.today() + timedelta(days=1), datetime.min.time())
        tomorrow_end = datetime.combine(date.today() + timedelta(days=1), datetime.max.time())
        
        scheduled_exams_query = select(func.count(NextDayExam.id)).where(
            and_(
                NextDayExam.scheduled_time >= tomorrow_start,
                NextDayExam.scheduled_time <= tomorrow_end,
                NextDayExam.status == EventStatus.SCHEDULED
            )
        )
        scheduled_exams_result = await self.db.execute(scheduled_exams_query)
        scheduled_exams = scheduled_exams_result.scalar() or 0
        
        # Get pending AI suggestions
        ai_suggestions_query = select(func.count(AISuggestion.id)).where(
            AISuggestion.status == SuggestionStatus.PENDING
        )
        ai_suggestions_result = await self.db.execute(ai_suggestions_query)
        ai_suggestions = ai_suggestions_result.scalar() or 0
        
        # Get overdue events
        overdue_events_query = select(func.count(ScheduledEvent.id)).where(
            and_(
                ScheduledEvent.scheduled_date < datetime.utcnow(),
                ScheduledEvent.status == EventStatus.SCHEDULED
            )
        )
        overdue_events_result = await self.db.execute(overdue_events_query)
        overdue_events = overdue_events_result.scalar() or 0
        
        # Calculate success rate this month
        month_start = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        total_events_query = select(func.count(ReproEvent.id)).where(
            ReproEvent.created_at >= month_start
        )
        total_events_result = await self.db.execute(total_events_query)
        total_events_this_month = total_events_result.scalar() or 0
        
        successful_events_query = select(func.count(ReproEvent.id)).where(
            and_(
                ReproEvent.created_at >= month_start,
                ReproEvent.outcome == "SUCCESS"
            )
        )
        successful_events_result = await self.db.execute(successful_events_query)
        successful_events = successful_events_result.scalar() or 0
        
        success_rate = (successful_events / total_events_this_month * 100) if total_events_this_month > 0 else 0
        
        # Get workflow performance stats
        workflow_performance = await self.get_workflow_template_stats()
        
        return ReproductionDashboard(
            active_workflows=active_workflows,
            pending_injections=pending_injections,
            scheduled_exams=scheduled_exams,
            ai_suggestions=ai_suggestions,
            overdue_events=overdue_events,
            success_rate_this_month=round(success_rate, 2),
            total_events_this_month=total_events_this_month,
            workflow_performance=workflow_performance
        )

    async def get_workflow_template_stats(self) -> List[WorkflowTemplateStats]:
        """Get performance statistics for workflow templates"""
        query = text("""
            SELECT 
                wt.id as template_id,
                wt.name as template_name,
                COUNT(aw.id) as total_instances,
                COUNT(CASE WHEN aw.status = 'ACTIVE' THEN 1 END) as active_instances,
                COUNT(CASE WHEN aw.status = 'COMPLETED' THEN 1 END) as completed_instances,
                COALESCE(AVG(CASE WHEN aw.status = 'COMPLETED' AND aw.actual_completion_at IS NOT NULL 
                    THEN EXTRACT(EPOCH FROM (aw.actual_completion_at - aw.started_at)) / 86400.0 END), 0) as avg_duration,
                MAX(aw.started_at) as last_used
            FROM workflow_templates wt
            LEFT JOIN active_workflows aw ON wt.id = aw.template_id
            WHERE wt.is_active = true
            GROUP BY wt.id, wt.name
            ORDER BY wt.name
        """)
        
        result = await self.db.execute(query)
        rows = result.fetchall()
        
        stats = []
        for row in rows:
            completed = row.completed_instances or 0
            total = row.total_instances or 0
            success_rate = (completed / total * 100) if total > 0 else 0
            
            stats.append(WorkflowTemplateStats(
                template_id=str(row.template_id),
                template_name=row.template_name,
                total_instances=total,
                active_instances=row.active_instances or 0,
                completed_instances=completed,
                success_rate=round(success_rate, 2),
                average_duration=round(row.avg_duration or 0, 2),
                last_used=row.last_used
            ))
        
        return stats

    async def get_animal_reproductive_summary(self, animal_id: str) -> Optional[AnimalReproductiveSummary]:
        """Get comprehensive reproductive summary for an animal"""
        # Get animal details
        animal_query = select(Animal).where(Animal.id == animal_id)
        animal_result = await self.db.execute(animal_query)
        animal = animal_result.scalar_one_or_none()
        
        if not animal:
            return None
        
        # Get active workflow
        active_workflow_query = select(ActiveWorkflow).options(
            selectinload(ActiveWorkflow.template)
        ).where(
            and_(
                ActiveWorkflow.animal_id == animal_id,
                ActiveWorkflow.status == WorkflowStatus.ACTIVE
            )
        ).order_by(desc(ActiveWorkflow.last_activity_at)).limit(1)
        
        active_workflow_result = await self.db.execute(active_workflow_query)
        active_workflow = active_workflow_result.scalar_one_or_none()
        
        # Get latest ultrasound
        last_ultrasound = await self.get_latest_ultrasound_for_animal(animal_id)
        
        # Get latest injection
        last_injection_query = select(DailyInjection).where(
            DailyInjection.animal_id == animal_id
        ).order_by(desc(DailyInjection.injection_date)).limit(1)
        last_injection_result = await self.db.execute(last_injection_query)
        last_injection = last_injection_result.scalar_one_or_none()
        
        # Get next exam
        next_exam_query = select(NextDayExam).where(
            and_(
                NextDayExam.animal_id == animal_id,
                NextDayExam.scheduled_time >= datetime.utcnow(),
                NextDayExam.status == EventStatus.SCHEDULED
            )
        ).order_by(NextDayExam.scheduled_time).limit(1)
        next_exam_result = await self.db.execute(next_exam_query)
        next_exam = next_exam_result.scalar_one_or_none()
        
        # Get pending AI suggestions
        pending_suggestions = await self.get_pending_suggestions_for_animal(animal_id)
        
        # Get recent events
        recent_events_query = select(ReproEvent).where(
            ReproEvent.animal_id == animal_id
        ).order_by(desc(ReproEvent.date)).limit(10)
        recent_events_result = await self.db.execute(recent_events_query)
        recent_events = recent_events_result.scalars().all()
        
        # Generate warning flags (simplified logic)
        warning_flags = []
        if last_ultrasound and (datetime.utcnow() - last_ultrasound.exam_date).days > 14:
            warning_flags.append("Overdue ultrasound examination")
        if active_workflow and active_workflow.status == WorkflowStatus.PAUSED:
            warning_flags.append("Workflow paused")
        if pending_suggestions:
            warning_flags.append(f"{len(pending_suggestions)} pending AI suggestions")
        
        return AnimalReproductiveSummary(
            animal_id=animal_id,
            animal_name=animal.name,
            internal_number=getattr(animal, 'internal_number', f'AN-{animal_id}'),
            species=animal.species,
            active_workflow=active_workflow,
            last_ultrasound=last_ultrasound,
            last_injection=last_injection,
            next_exam=next_exam,
            pending_suggestions=pending_suggestions,
            recent_events=recent_events,
            breeding_readiness=last_ultrasound.breeding_readiness if last_ultrasound else None,
            warning_flags=warning_flags
        )

    async def get_daily_operations_overview(self, target_date: Optional[date] = None) -> DailyOperationsOverview:
        """Get daily operations overview for a specific date"""
        if not target_date:
            target_date = date.today()
        
        start_datetime = datetime.combine(target_date, datetime.min.time())
        end_datetime = datetime.combine(target_date, datetime.max.time())
        
        # Get injection counts
        injections_query = text("""
            SELECT 
                COUNT(*) as total,
                COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed,
                COUNT(CASE WHEN status = 'SCHEDULED' THEN 1 END) as pending
            FROM daily_injections 
            WHERE injection_date >= :start_date AND injection_date <= :end_date
        """)
        
        injections_result = await self.db.execute(injections_query, {
            'start_date': start_datetime,
            'end_date': end_datetime
        })
        injections_row = injections_result.fetchone()
        
        # Get exam counts
        exams_query = text("""
            SELECT 
                COUNT(*) as total,
                COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed,
                COUNT(CASE WHEN status = 'SCHEDULED' THEN 1 END) as pending
            FROM next_day_exams 
            WHERE scheduled_time >= :start_date AND scheduled_time <= :end_date
        """)
        
        exams_result = await self.db.execute(exams_query, {
            'start_date': start_datetime,
            'end_date': end_datetime
        })
        exams_row = exams_result.fetchone()
        
        # Get workflow counts
        workflows_query = select(func.count(ActiveWorkflow.id)).where(
            ActiveWorkflow.status == WorkflowStatus.ACTIVE
        )
        workflows_result = await self.db.execute(workflows_query)
        animals_with_workflows = workflows_result.scalar() or 0
        
        # Get overdue events
        overdue_query = select(func.count(ScheduledEvent.id)).where(
            and_(
                ScheduledEvent.scheduled_date < start_datetime,
                ScheduledEvent.status == EventStatus.SCHEDULED
            )
        )
        overdue_result = await self.db.execute(overdue_query)
        overdue_events = overdue_result.scalar() or 0
        
        return DailyOperationsOverview(
            date=target_date,
            total_animals=0,  # Would need to be calculated based on active animals
            animals_with_injections=injections_row.total if injections_row else 0,
            animals_with_exams=exams_row.total if exams_row else 0,
            animals_with_workflows=animals_with_workflows,
            overdue_events=overdue_events,
            critical_alerts=0,  # Would be calculated based on priority/severity
            injections_completed=injections_row.completed if injections_row else 0,
            injections_pending=injections_row.pending if injections_row else 0,
            exams_completed=exams_row.completed if exams_row else 0,
            exams_pending=exams_row.pending if exams_row else 0
        )

    # =====================================
    # NEW METHODS FOR FRONTEND COMPATIBILITY
    # =====================================

    async def get_ai_suggestions_for_animal(self, animal_id: str) -> List[Dict[str, Any]]:
        """Get AI suggestions for a specific animal"""
        # Mock AI suggestions for now
        return [
            {
                "id": f"ai-{animal_id}-001",
                "animal_id": animal_id,
                "suggestion_type": "PROTOCOL_ASSIGNMENT",
                "protocol_name": "Superovulation Protocol",
                "confidence": 0.92,
                "priority": "HIGH",
                "status": "PENDING",
                "reasoning": "Animal shows optimal follicular development",
                "created_at": datetime.utcnow().isoformat(),
                "expires_at": (datetime.utcnow() + timedelta(hours=24)).isoformat()
            }
        ]

    async def get_workflow_templates(self) -> List[Dict[str, Any]]:
        """Get all workflow templates"""
        return [
            {
                "id": "wf-001",
                "name": "Standard Embryo Transfer",
                "description": "Standard protocol for embryo transfer procedures",
                "species": ["BOVINE", "EQUINE"],
                "duration_days": 21,
                "step_count": 8,
                "success_rate": 87.5,
                "is_active": True
            },
            {
                "id": "wf-002",
                "name": "OPU Collection",
                "description": "Ovum pick-up collection protocol",
                "species": ["BOVINE"],
                "duration_days": 7,
                "step_count": 5,
                "success_rate": 92.3,
                "is_active": True
            }
        ]

    async def create_workflow_template(self, template_data: WorkflowTemplateCreate) -> Dict[str, Any]:
        """Create a new workflow template"""
        # Mock creation for now
        template_id = f"wf-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}"
        return {
            "id": template_id,
            "name": template_data.name,
            "description": template_data.description,
            "created_at": datetime.utcnow().isoformat(),
            "is_active": True
        }

    async def assign_bulk_workflow(self, assignment: BulkWorkflowAssignment) -> List[Dict[str, Any]]:
        """Assign workflow to multiple animals"""
        workflows = []
        for animal_id in assignment.animal_ids:
            workflow_id = f"aw-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}-{animal_id[-4:]}"
            workflows.append({
                "id": workflow_id,
                "animal_id": animal_id,
                "template_id": assignment.template_id,
                "status": "ACTIVE",
                "progress_percentage": 0,
                "assigned_at": datetime.utcnow().isoformat()
            })
        return workflows

    async def get_today_injections(self) -> List[Dict[str, Any]]:
        """Get today's injections"""
        return [
            {
                "id": "inj-001",
                "animal_id": "storm-001",
                "medication": "GnRH",
                "dosage": "100mcg",
                "status": "PENDING",
                "scheduled_time": "09:00",
                "technician": "Dr. Smith"
            },
            {
                "id": "inj-002", 
                "animal_id": "sahara-002",
                "medication": "Prostaglandin",
                "dosage": "25mg",
                "status": "COMPLETED",
                "scheduled_time": "08:30",
                "technician": "Dr. Johnson"
            }
        ]

    async def get_next_day_exams(self) -> List[Dict[str, Any]]:
        """Get next day examinations"""
        tomorrow = datetime.utcnow() + timedelta(days=1)
        return [
            {
                "id": "exam-001",
                "animal_id": "thunder-003", 
                "exam_type": "ULTRASOUND",
                "scheduled_time": "10:00",
                "veterinarian": "Dr. Wilson",
                "notes": "Follow-up scan for follicle development"
            },
            {
                "id": "exam-002",
                "animal_id": "bessie-004",
                "exam_type": "PREGNANCY_CHECK",
                "scheduled_time": "14:30", 
                "veterinarian": "Dr. Brown",
                "notes": "30-day pregnancy confirmation"
            }
        ]

    async def get_hub_animals(self) -> List[Dict[str, Any]]:
        """Get animals data for reproduction hub"""
        # This would normally query the animals table and enhance with reproductive data
        # For now, return mock data that matches the frontend expectations
        return [
            {
                "id": "storm-001",
                "name": "Storm",
                "species": "Horse", 
                "role": "DONOR",
                "status": "ACTIVE",
                "location": "Barn A",
                "customer": "Elite Farms",
                "lastUltrasoundDate": "2024-01-15",
                "nextExamDate": "2024-01-22",
                "breedingReadiness": "OPTIMAL",
                "hasActiveWorkflow": True,
                "hasInjectionToday": True,
                "hasAISuggestions": True
            },
            {
                "id": "sahara-002", 
                "name": "Sahara",
                "species": "Camel",
                "role": "RECIPIENT",
                "status": "ACTIVE", 
                "location": "Paddock B",
                "customer": "Desert Ranch",
                "lastUltrasoundDate": "2024-01-14",
                "nextExamDate": "2024-01-21",
                "breedingReadiness": "READY",
                "hasActiveWorkflow": False,
                "hasInjectionToday": False,
                "hasAISuggestions": False
            }
        ] 