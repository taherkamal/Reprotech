"""
Reproduction management models.
Handles reproductive events, AI suggestions, workflows, and related data.
"""

import enum
from datetime import datetime, date
from typing import Optional, List
from uuid import uuid4, UUID

from sqlalchemy import (
    Column, String, Integer, DateTime, Boolean, Text, Date, Time,
    ForeignKey, Float, JSON, Enum as SQLEnum
)
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID as PGUUID

from app.core.database import Base


class EventType(str, enum.Enum):
    """Types of reproductive events"""
    HEAT_DETECTION = "HEAT_DETECTION"
    ARTIFICIAL_INSEMINATION = "ARTIFICIAL_INSEMINATION"
    PREGNANCY_CHECK = "PREGNANCY_CHECK"
    ULTRASOUND = "ULTRASOUND"
    CALVING = "CALVING"
    BREEDING_SOUNDNESS = "BREEDING_SOUNDNESS"
    HORMONE_TREATMENT = "HORMONE_TREATMENT"
    EMBRYO_TRANSFER = "EMBRYO_TRANSFER"
    SYNCHRONIZATION = "SYNCHRONIZATION"
    OTHER = "OTHER"


class EventStatus(str, enum.Enum):
    """Status of reproductive events"""
    SCHEDULED = "SCHEDULED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    RESCHEDULED = "RESCHEDULED"


class Priority(str, enum.Enum):
    """Priority levels"""
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    URGENT = "URGENT"


class WorkflowStatus(str, enum.Enum):
    """Workflow execution status"""
    DRAFT = "DRAFT"
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    PAUSED = "PAUSED"
    CANCELLED = "CANCELLED"


class WorkflowPhase(str, enum.Enum):
    """Phases of reproduction workflow"""
    PREPARATION = "PREPARATION"
    SYNCHRONIZATION = "SYNCHRONIZATION"
    BREEDING = "BREEDING"
    PREGNANCY_CHECK = "PREGNANCY_CHECK"
    FOLLOW_UP = "FOLLOW_UP"


class SuggestionStatus(str, enum.Enum):
    """AI suggestion status"""
    PENDING = "PENDING"
    ACCEPTED = "ACCEPTED"
    REJECTED = "REJECTED"
    MODIFIED = "MODIFIED"


class AnimalRole(str, enum.Enum):
    """Role of animal in breeding"""
    RECIPIENT = "RECIPIENT"
    DONOR = "DONOR"
    NATURAL_BREEDING = "NATURAL_BREEDING"


class BreedingReadiness(str, enum.Enum):
    """Breeding readiness assessment"""
    READY = "READY"
    NOT_READY = "NOT_READY"
    CONDITIONAL = "CONDITIONAL"


class CLQuality(str, enum.Enum):
    """Corpus Luteum quality"""
    EXCELLENT = "EXCELLENT"
    GOOD = "GOOD"
    FAIR = "FAIR"
    POOR = "POOR"


class UterineEndometritis(str, enum.Enum):
    """Uterine endometritis status"""
    NONE = "NONE"
    MILD = "MILD"
    MODERATE = "MODERATE"
    SEVERE = "SEVERE"


class OverallAssessment(str, enum.Enum):
    """Overall reproductive assessment"""
    EXCELLENT = "EXCELLENT"
    GOOD = "GOOD"
    FAIR = "FAIR"
    POOR = "POOR"


class ReproEvent(Base):
    """
    Reproductive events for animals.
    Tracks all reproductive activities and outcomes.
    """
    __tablename__ = "repro_events"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid4, index=True)
    animal_id = Column(String(50), ForeignKey("animals.id"), nullable=False, index=True)
    event_type = Column(SQLEnum(EventType), nullable=False, index=True)
    status = Column(SQLEnum(EventStatus), default=EventStatus.SCHEDULED, index=True)
    
    # Event timing
    scheduled_date = Column(Date, nullable=False, index=True)
    scheduled_time = Column(Time)
    actual_date = Column(Date, index=True)
    actual_time = Column(Time)
    
    # Personnel
    technician_id = Column(String(50), ForeignKey("employees.id"), index=True)
    veterinarian_id = Column(String(50), ForeignKey("employees.employee_id"), index=True)
    
    # Event details
    notes = Column(Text)
    outcome = Column(Text)
    recommendations = Column(Text)
    
    # Source tracking
    source_module = Column(String(100), index=True)
    workflow_id = Column(PGUUID(as_uuid=True), ForeignKey("active_workflows.id"), index=True)
    
    # Metadata
    priority = Column(SQLEnum(Priority), default=Priority.MEDIUM)
    tags = Column(JSON)
    custom_fields = Column(JSON)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    animal = relationship("Animal", back_populates="repro_events")
    technician = relationship("Employee", foreign_keys=[technician_id])
    veterinarian = relationship("Employee", foreign_keys=[veterinarian_id])
    workflow = relationship("ActiveWorkflow", back_populates="events")


class AISuggestion(Base):
    """
    AI-generated suggestions for reproductive management.
    """
    __tablename__ = "ai_suggestions"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid4, index=True)
    animal_id = Column(String(50), ForeignKey("animals.id"), nullable=False, index=True)
    suggestion_type = Column(String(100), nullable=False, index=True)
    status = Column(SQLEnum(SuggestionStatus), default=SuggestionStatus.PENDING, index=True)
    
    # Suggestion content
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    reasoning = Column(Text)
    confidence_score = Column(Float)
    
    # Suggested actions
    suggested_date = Column(Date, index=True)
    suggested_actions = Column(JSON)
    
    # AI model info
    model_version = Column(String(50))
    data_sources = Column(JSON)
    
    # User feedback
    user_response = Column(Text)
    feedback_rating = Column(Integer)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    responded_at = Column(DateTime)
    
    # Relationships
    animal = relationship("Animal")


class WorkflowTemplate(Base):
    """
    Templates for reproductive workflows.
    Define standard procedures and protocols.
    """
    __tablename__ = "workflow_templates"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid4, index=True)
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text)
    category = Column(String(100), index=True)
    
    # Template configuration
    is_active = Column(Boolean, default=True, index=True)
    is_default = Column(Boolean, default=False)
    version = Column(String(20), default="1.0")
    
    # Workflow definition
    phases = Column(JSON, nullable=False)  # Structured workflow phases
    duration_days = Column(Integer)
    
    # Usage tracking
    usage_count = Column(Integer, default=0)
    success_rate = Column(Float)
    
    # Metadata
    created_by = Column(String(50), ForeignKey("employees.employee_id"))
    tags = Column(JSON)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    creator = relationship("Employee")
    active_workflows = relationship("ActiveWorkflow", back_populates="template")


class ActiveWorkflow(Base):
    """
    Active reproductive workflows for specific animals.
    """
    __tablename__ = "active_workflows"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid4, index=True)
    animal_id = Column(String(50), ForeignKey("animals.id"), nullable=False, index=True)
    template_id = Column(PGUUID(as_uuid=True), ForeignKey("workflow_templates.id"), nullable=False)
    
    # Workflow status
    status = Column(SQLEnum(WorkflowStatus), default=WorkflowStatus.ACTIVE, index=True)
    current_phase = Column(SQLEnum(WorkflowPhase), index=True)
    phase_progress = Column(Float, default=0.0)
    
    # Timing
    start_date = Column(Date, nullable=False, index=True)
    expected_end_date = Column(Date, index=True)
    actual_end_date = Column(Date)
    
    # Personnel
    assigned_technician = Column(String(50), ForeignKey("employees.id"))
    supervising_vet = Column(String(50), ForeignKey("employees.id"))
    
    # Workflow data
    current_step = Column(Integer, default=1)
    total_steps = Column(Integer)
    completed_steps = Column(JSON)
    
    # Notes and modifications
    notes = Column(Text)
    modifications = Column(JSON)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    animal = relationship("Animal")
    template = relationship("WorkflowTemplate", back_populates="active_workflows")
    technician = relationship("Employee", foreign_keys=[assigned_technician])
    veterinarian = relationship("Employee", foreign_keys=[supervising_vet])
    events = relationship("ReproEvent", back_populates="workflow")


class DailyInjection(Base):
    """
    Daily injection records for hormone treatments.
    """
    __tablename__ = "daily_injections"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid4, index=True)
    animal_id = Column(String(50), ForeignKey("animals.id"), nullable=False, index=True)
    workflow_id = Column(PGUUID(as_uuid=True), ForeignKey("active_workflows.id"))
    
    # Injection details
    injection_date = Column(Date, nullable=False, index=True)
    injection_time = Column(Time)
    medication = Column(String(200), nullable=False)
    dosage = Column(String(100))
    route = Column(String(50))  # IM, IV, SC, etc.
    
    # Personnel
    administered_by = Column(String(50), ForeignKey("employees.id"))
    
    # Status and notes
    status = Column(String(50), default="SCHEDULED", index=True)
    notes = Column(Text)
    side_effects = Column(Text)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    administered_at = Column(DateTime)
    
    # Relationships
    animal = relationship("Animal")
    workflow = relationship("ActiveWorkflow")
    technician = relationship("Employee")


class NextDayExam(Base):
    """
    Next day examination records.
    """
    __tablename__ = "next_day_exams"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid4, index=True)
    animal_id = Column(String(50), ForeignKey("animals.id"), nullable=False, index=True)
    workflow_id = Column(PGUUID(as_uuid=True), ForeignKey("active_workflows.id"))
    
    # Exam details
    exam_date = Column(Date, nullable=False, index=True)
    exam_time = Column(Time)
    exam_type = Column(String(100))
    
    # Findings
    breeding_readiness = Column(SQLEnum(BreedingReadiness))
    notes = Column(Text)
    recommendations = Column(Text)
    
    # Personnel
    examined_by = Column(String(50), ForeignKey("employees.id"))
    
    # Status
    status = Column(String(50), default="SCHEDULED", index=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    examined_at = Column(DateTime)
    
    # Relationships
    animal = relationship("Animal")
    workflow = relationship("ActiveWorkflow")
    examiner = relationship("Employee")


class UltrasoundSummary(Base):
    """
    Ultrasound examination summaries.
    """
    __tablename__ = "ultrasound_summaries"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid4, index=True)
    animal_id = Column(String(50), ForeignKey("animals.id"), nullable=False, index=True)
    exam_date = Column(Date, nullable=False, index=True)
    
    # Ultrasound findings
    cl_quality = Column(SQLEnum(CLQuality))
    follicle_count = Column(Integer)
    largest_follicle_size = Column(Float)
    uterine_endometritis = Column(SQLEnum(UterineEndometritis))
    overall_assessment = Column(SQLEnum(OverallAssessment))
    
    # Detailed findings
    detailed_findings = Column(Text)
    recommendations = Column(Text)
    
    # Images and attachments
    image_urls = Column(JSON)
    attachments = Column(JSON)
    
    # Personnel
    performed_by = Column(String(50), ForeignKey("employees.id"))
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    animal = relationship("Animal")
    technician = relationship("Employee")


class ScheduledEvent(Base):
    """
    Scheduled reproductive events and reminders.
    """
    __tablename__ = "scheduled_events"

    id = Column(PGUUID(as_uuid=True), primary_key=True, default=uuid4, index=True)
    animal_id = Column(String(50), ForeignKey("animals.id"), nullable=False, index=True)
    workflow_id = Column(PGUUID(as_uuid=True), ForeignKey("active_workflows.id"))
    
    # Event details
    event_type = Column(SQLEnum(EventType), nullable=False, index=True)
    scheduled_date = Column(Date, nullable=False, index=True)
    scheduled_time = Column(Time)
    
    # Event configuration
    title = Column(String(200), nullable=False)
    description = Column(Text)
    priority = Column(SQLEnum(Priority), default=Priority.MEDIUM)
    
    # Personnel assignment
    assigned_to = Column(String(50), ForeignKey("employees.id"))
    
    # Status and completion
    status = Column(SQLEnum(EventStatus), default=EventStatus.SCHEDULED, index=True)
    completed_at = Column(DateTime)
    notes = Column(Text)
    
    # Reminders
    reminder_sent = Column(Boolean, default=False)
    reminder_datetime = Column(DateTime)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    animal = relationship("Animal")
    workflow = relationship("ActiveWorkflow")
    assignee = relationship("Employee")
