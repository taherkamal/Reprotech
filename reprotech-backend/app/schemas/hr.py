"""
HR (Human Resources) Pydantic schemas.
"""

from typing import Optional, List
from datetime import date, datetime
from pydantic import BaseModel, str, Field, ConfigDict

from app.models.hr import EmployeeStatus, LeaveType, LeaveStatus


# Employee Schemas
class EmployeeBase(BaseModel):
    employee_id: str = Field(..., min_length=1, max_length=50)
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    middle_name: Optional[str] = Field(None, max_length=100)
    date_of_birth: Optional[date] = None
    gender: Optional[str] = Field(None, max_length=10)
    national_id: Optional[str] = Field(None, max_length=50)
    email: str
    phone: Optional[str] = Field(None, max_length=20)
    emergency_contact: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = None
    department_id: Optional[int] = None
    position: Optional[str] = Field(None, max_length=100)
    hire_date: date
    contract_end_date: Optional[date] = None
    salary: Optional[float] = Field(None, ge=0)
    currency: str = Field("USD", max_length=3)


class EmployeeCreate(EmployeeBase):
    user_id: Optional[int] = None


class EmployeeUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, min_length=1, max_length=100)
    middle_name: Optional[str] = Field(None, max_length=100)
    date_of_birth: Optional[date] = None
    gender: Optional[str] = Field(None, max_length=10)
    national_id: Optional[str] = Field(None, max_length=50)
    email: Optional[str] = None
    phone: Optional[str] = Field(None, max_length=20)
    emergency_contact: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = None
    department_id: Optional[int] = None
    position: Optional[str] = Field(None, max_length=100)
    contract_end_date: Optional[date] = None
    status: Optional[EmployeeStatus] = None
    salary: Optional[float] = Field(None, ge=0)
    currency: Optional[str] = Field(None, max_length=3)


class EmployeeResponse(EmployeeBase):
    id: int
    user_id: Optional[int] = None
    status: EmployeeStatus
    created_at: datetime
    updated_at: datetime
    department: Optional["DepartmentResponse"] = None
    
    model_config = ConfigDict(from_attributes=True)


class EmployeeFilter(BaseModel):
    department: Optional[str] = None
    status: Optional[str] = None
    search: Optional[str] = None


class EmployeeSearchResult(BaseModel):
    items: List[EmployeeResponse]
    total: int
    skip: int
    limit: int


# Department Schemas
class DepartmentBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    code: str = Field(..., min_length=1, max_length=20)
    description: Optional[str] = None
    manager_id: Optional[int] = None
    parent_department_id: Optional[int] = None


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentResponse(DepartmentBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


# Leave Request Schemas
class LeaveRequestBase(BaseModel):
    employee_id: int
    leave_type: LeaveType
    start_date: date
    end_date: date
    reason: Optional[str] = None


class LeaveRequestCreate(LeaveRequestBase):
    pass


class LeaveRequestResponse(LeaveRequestBase):
    id: int
    status: LeaveStatus
    approved_by_id: Optional[int] = None
    approval_date: Optional[datetime] = None
    rejection_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    employee: Optional[EmployeeResponse] = None
    
    model_config = ConfigDict(from_attributes=True)


# Attendance Schemas
class AttendanceRecord(BaseModel):
    employee_id: int
    date: date
    check_in_time: Optional[datetime] = None
    check_out_time: Optional[datetime] = None
    total_hours: Optional[float] = None
    overtime_hours: float = 0
    is_holiday: bool = False
    is_weekend: bool = False
    notes: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)


# Payroll Schemas
class PayrollSummary(BaseModel):
    employee_id: int
    month: int
    year: int
    basic_salary: float
    allowances: float = 0
    deductions: float = 0
    overtime_pay: float = 0
    gross_salary: float
    net_salary: float
    working_days: int
    present_days: int
    absent_days: int
    leave_days: int
    overtime_hours: float = 0
    currency: str = "USD"
    
    model_config = ConfigDict(from_attributes=True)
