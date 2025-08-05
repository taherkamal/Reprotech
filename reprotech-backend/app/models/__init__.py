"""
Database models package.
"""

from app.models.user import User, UserRole
from app.models.customer import Customer, CustomerContact, CustomerType, CustomerStatus, ContactType
from app.models.animal import (
    Animal, Species, Breed, InternalNumber, Branch,
    AnimalStatus, Sex, ReproductiveStatus, InternalNumberType
)
# Temporarily disable finance models due to foreign key mismatches
# from app.models.finance import (
#     ChartOfAccounts, CostCenter, ServiceCost, Invoice, InvoiceLine, Payment,
#     ModuleIntegration, CurrencyCode, PaymentStatus, PaymentMethod, 
#     InvoiceStatus, ModuleSource, AccountType, ServiceType
# )
# Temporarily disable reproduction models due to foreign key issues
# from app.models.reproduction import (
#     ReproEvent, AISuggestion, WorkflowTemplate, ActiveWorkflow,
#     DailyInjection, NextDayExam, UltrasoundSummary, ScheduledEvent,
#     EventType, EventStatus, Priority, WorkflowStatus, WorkflowPhase,
#     SuggestionStatus, AnimalRole, BreedingReadiness, CLQuality,
#     UterineEndometritis, OverallAssessment
# )
# Temporarily disable problematic imports to get server running
# from app.models.inventory import (
#     InventoryItem, StockMovement, InventoryCategory, InventorySupplier,
#     StorageLocation, ItemStatus, ItemCategory, MovementType
# )
# Temporarily disable problematic models to get server running
# from app.models.hr import (
#     Employee, Department, LeaveRequest, AttendanceRecord,
#     EmployeeStatus, LeaveType, LeaveStatus
# )
# from app.models.laboratory import (
#     LabResult, LabTest, LabEquipment, EquipmentMaintenance,
#     QualityControl, MediaPreparation, TestStatus, EquipmentStatus,
#     QCResult, MediaType
# )
# from app.models.biobank import (
#     BiobankSample, StorageTank, BiobankStorageLocation,
#     TransferLog, TemperatureLog, TankMaintenance, TankAlert,
#     SampleType, SampleStatus, TankType, TankStatus, TransferStatus, AlertSeverity
# )

__all__ = [
    "User",
    "UserRole",
    "Customer",
    "CustomerContact", 
    "CustomerType",
    "CustomerStatus",
    "ContactType",
    "Animal",
    "Species", 
    "Breed",
    "InternalNumber",
    "Branch",
    "AnimalStatus",
    "Sex",
    "ReproductiveStatus",
    "InternalNumberType",
    # Temporarily disabled finance models due to foreign key mismatches
    # "ChartOfAccounts",
    # "CostCenter",
    # "ServiceCost",
    # "Invoice",
    # "InvoiceLine",
    # "Payment",
    # "ModuleIntegration",
    # "CurrencyCode",
    # "PaymentStatus",
    # "PaymentMethod",
    # "InvoiceStatus", 
    # "ModuleSource",
    # "AccountType",
    # "ServiceType",
    # Temporarily disabled reproduction models due to foreign key issues
    # "ReproEvent",
    # "AISuggestion", 
    # "WorkflowTemplate",
    # "ActiveWorkflow",
    # "DailyInjection",
    # "NextDayExam",
    # "UltrasoundSummary",
    # "ScheduledEvent",
    # "EventType",
    # "EventStatus",
    # "Priority",
    # "WorkflowStatus",
    # "WorkflowPhase",
    # "SuggestionStatus",
    # "AnimalRole",
    # "BreedingReadiness",
    # "CLQuality",
    # "UterineEndometritis",
    # "OverallAssessment",
    # Temporarily disabled models
    # "InventoryItem",
    # "StockMovement",
    # "InventoryCategory",
    # "InventorySupplier",
    # "StorageLocation",
    # "ItemStatus",
    # "ItemCategory",
    # "MovementType",
    # "Employee",
    # "Department",
    # "LeaveRequest",
    # "AttendanceRecord",
    # "EmployeeStatus",
    # "LeaveType",
    # "LeaveStatus",
    # "LabResult",
    # "LabTest",
    # "LabEquipment",
    # "EquipmentMaintenance",
    # "QualityControl",
    # "MediaPreparation",
    # "TestStatus",
    # "EquipmentStatus",
    # "QCResult",
    # "MediaType",
    # "BiobankSample",
    # "StorageTank",
    # "BiobankStorageLocation",
    # "TransferLog",
    # "TemperatureLog",
    # "TankMaintenance",
    # "TankAlert",
    # "SampleType",
    # "SampleStatus",
    # "TankType",
    # "TankStatus",
    # "TransferStatus",
    # "AlertSeverity"
] 
