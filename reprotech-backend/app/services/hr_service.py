"""
HR (Human Resources) service layer.
"""

from typing import List, Optional
from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from fastapi import HTTPException, status

from app.models.hr import Employee, Department, LeaveRequest, AttendanceRecord, EmployeeStatus, LeaveStatus
from app.schemas.hr import (
    EmployeeCreate, EmployeeUpdate, EmployeeFilter, EmployeeSearchResult,
    DepartmentCreate, LeaveRequestCreate, PayrollSummary
)


class HRService:
    def __init__(self, db: Session):
        self.db = db
    
    # Employee Management
    async def create_employee(self, employee_data: EmployeeCreate, created_by_id: int) -> Employee:
        """Create a new employee"""
        # Check if employee ID already exists
        existing = self.db.query(Employee).filter(Employee.employee_id == employee_data.employee_id).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Employee ID {employee_data.employee_id} already exists"
            )
        
        employee = Employee(**employee_data.model_dump())
        self.db.add(employee)
        self.db.commit()
        self.db.refresh(employee)
        return employee
    
    async def get_employee(self, employee_id: int) -> Optional[Employee]:
        """Get employee by ID"""
        return self.db.query(Employee).filter(Employee.id == employee_id).first()
    
    async def search_employees(self, filter_params: EmployeeFilter, skip: int, limit: int) -> EmployeeSearchResult:
        """Search employees with filters"""
        query = self.db.query(Employee)
        
        # Apply filters
        if filter_params.department:
            query = query.join(Department).filter(Department.name.ilike(f"%{filter_params.department}%"))
        
        if filter_params.status:
            query = query.filter(Employee.status == filter_params.status)
        
        if filter_params.search:
            search = f"%{filter_params.search}%"
            query = query.filter(
                or_(
                    Employee.first_name.ilike(search),
                    Employee.last_name.ilike(search),
                    Employee.employee_id.ilike(search),
                    Employee.email.ilike(search),
                    Employee.position.ilike(search)
                )
            )
        
        # Get total count
        total = query.count()
        
        # Apply pagination
        employees = query.offset(skip).limit(limit).all()
        
        return EmployeeSearchResult(
            items=employees,
            total=total,
            skip=skip,
            limit=limit
        )
    
    async def update_employee(self, employee_id: int, employee_data: EmployeeUpdate) -> Employee:
        """Update employee information"""
        employee = await self.get_employee(employee_id)
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        update_data = employee_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(employee, field, value)
        
        self.db.commit()
        self.db.refresh(employee)
        return employee
    
    async def delete_employee(self, employee_id: int):
        """Delete an employee"""
        employee = await self.get_employee(employee_id)
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        # Mark as terminated instead of hard delete
        employee.status = EmployeeStatus.TERMINATED
        self.db.commit()
    
    # Department Management
    async def create_department(self, department_data: DepartmentCreate) -> Department:
        """Create a new department"""
        # Check if department code already exists
        existing = self.db.query(Department).filter(Department.code == department_data.code).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Department code {department_data.code} already exists"
            )
        
        department = Department(**department_data.model_dump())
        self.db.add(department)
        self.db.commit()
        self.db.refresh(department)
        return department
    
    async def list_departments(self) -> List[Department]:
        """List all active departments"""
        return self.db.query(Department).filter(Department.is_active == True).all()
    
    # Leave Management
    async def create_leave_request(self, leave_data: LeaveRequestCreate, employee_id: int) -> LeaveRequest:
        """Create a new leave request"""
        # Validate employee exists
        employee = await self.get_employee(leave_data.employee_id)
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        # Check for overlapping leave requests
        overlapping = self.db.query(LeaveRequest).filter(
            and_(
                LeaveRequest.employee_id == leave_data.employee_id,
                LeaveRequest.status != LeaveStatus.CANCELLED,
                or_(
                    and_(
                        LeaveRequest.start_date <= leave_data.start_date,
                        LeaveRequest.end_date >= leave_data.start_date
                    ),
                    and_(
                        LeaveRequest.start_date <= leave_data.end_date,
                        LeaveRequest.end_date >= leave_data.end_date
                    )
                )
            )
        ).first()
        
        if overlapping:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Overlapping leave request exists"
            )
        
        leave_request = LeaveRequest(**leave_data.model_dump())
        self.db.add(leave_request)
        self.db.commit()
        self.db.refresh(leave_request)
        return leave_request
    
    async def list_leave_requests(
        self, 
        employee_id: Optional[int] = None,
        status: Optional[str] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ) -> List[LeaveRequest]:
        """List leave requests with filters"""
        query = self.db.query(LeaveRequest)
        
        if employee_id:
            query = query.filter(LeaveRequest.employee_id == employee_id)
        
        if status:
            query = query.filter(LeaveRequest.status == status)
        
        if start_date:
            query = query.filter(LeaveRequest.start_date >= start_date)
        
        if end_date:
            query = query.filter(LeaveRequest.end_date <= end_date)
        
        return query.order_by(LeaveRequest.created_at.desc()).all()
    
    async def approve_leave_request(self, request_id: int, approved_by_id: int) -> LeaveRequest:
        """Approve a leave request"""
        leave_request = self.db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()
        if not leave_request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Leave request not found"
            )
        
        if leave_request.status != LeaveStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Leave request is not pending"
            )
        
        leave_request.status = LeaveStatus.APPROVED
        leave_request.approved_by_id = approved_by_id
        leave_request.approval_date = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(leave_request)
        return leave_request
    
    async def reject_leave_request(self, request_id: int, reason: str, rejected_by_id: int) -> LeaveRequest:
        """Reject a leave request"""
        leave_request = self.db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()
        if not leave_request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Leave request not found"
            )
        
        if leave_request.status != LeaveStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Leave request is not pending"
            )
        
        leave_request.status = LeaveStatus.REJECTED
        leave_request.rejection_reason = reason
        leave_request.approved_by_id = rejected_by_id
        leave_request.approval_date = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(leave_request)
        return leave_request
    
    # Attendance Management
    async def record_attendance(self, attendance_data: AttendanceRecord) -> AttendanceRecord:
        """Record employee attendance"""
        # Check if attendance already exists for the date
        existing = self.db.query(AttendanceRecord).filter(
            and_(
                AttendanceRecord.employee_id == attendance_data.employee_id,
                AttendanceRecord.date == attendance_data.date
            )
        ).first()
        
        if existing:
            # Update existing record
            for field, value in attendance_data.model_dump(exclude_unset=True).items():
                setattr(existing, field, value)
            attendance = existing
        else:
            # Create new record
            attendance = AttendanceRecord(**attendance_data.model_dump())
            self.db.add(attendance)
        
        # Calculate total hours if check in and out are provided
        if attendance.check_in_time and attendance.check_out_time:
            delta = attendance.check_out_time - attendance.check_in_time
            attendance.total_hours = delta.total_seconds() / 3600
            
            # Calculate overtime (assuming 8 hour workday)
            if attendance.total_hours > 8 and not attendance.is_holiday and not attendance.is_weekend:
                attendance.overtime_hours = attendance.total_hours - 8
        
        self.db.commit()
        self.db.refresh(attendance)
        return attendance
    
    async def get_attendance_records(
        self, 
        employee_id: int, 
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ) -> List[AttendanceRecord]:
        """Get attendance records for an employee"""
        query = self.db.query(AttendanceRecord).filter(AttendanceRecord.employee_id == employee_id)
        
        if start_date:
            query = query.filter(AttendanceRecord.date >= start_date)
        
        if end_date:
            query = query.filter(AttendanceRecord.date <= end_date)
        
        return query.order_by(AttendanceRecord.date.desc()).all()
    
    # Payroll
    async def calculate_payroll(self, employee_id: int, month: int, year: int) -> PayrollSummary:
        """Calculate payroll summary for an employee"""
        employee = await self.get_employee(employee_id)
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        # Get attendance records for the month
        start_date = date(year, month, 1)
        if month == 12:
            end_date = date(year + 1, 1, 1) - timedelta(days=1)
        else:
            end_date = date(year, month + 1, 1) - timedelta(days=1)
        
        attendance_records = await self.get_attendance_records(employee_id, start_date, end_date)
        
        # Calculate working days (excluding weekends)
        working_days = 0
        current = start_date
        while current <= end_date:
            if current.weekday() < 5:  # Monday to Friday
                working_days += 1
            current += timedelta(days=1)
        
        # Calculate present days and overtime
        present_days = len(attendance_records)
        total_overtime = sum(record.overtime_hours for record in attendance_records)
        
        # Get approved leave days
        leave_requests = await self.list_leave_requests(
            employee_id=employee_id,
            status=LeaveStatus.APPROVED.value,
            start_date=start_date,
            end_date=end_date
        )
        
        leave_days = 0
        for leave in leave_requests:
            # Calculate leave days within the month
            leave_start = max(leave.start_date, start_date)
            leave_end = min(leave.end_date, end_date)
            leave_days += (leave_end - leave_start).days + 1
        
        # Calculate absent days
        absent_days = working_days - present_days - leave_days
        
        # Calculate salary
        basic_salary = employee.salary or 0
        daily_rate = basic_salary / working_days if working_days > 0 else 0
        overtime_rate = daily_rate / 8 * 1.5  # 1.5x for overtime
        
        # Allowances and deductions (simplified)
        allowances = 0  # Can be customized based on company policy
        deductions = absent_days * daily_rate  # Deduct for absent days
        overtime_pay = total_overtime * overtime_rate
        
        gross_salary = basic_salary + allowances + overtime_pay
        net_salary = gross_salary - deductions
        
        return PayrollSummary(
            employee_id=employee_id,
            month=month,
            year=year,
            basic_salary=basic_salary,
            allowances=allowances,
            deductions=deductions,
            overtime_pay=overtime_pay,
            gross_salary=gross_salary,
            net_salary=net_salary,
            working_days=working_days,
            present_days=present_days,
            absent_days=absent_days,
            leave_days=leave_days,
            overtime_hours=total_overtime,
            currency=employee.currency
        )
    
    async def process_monthly_payroll(self, month: int, year: int) -> dict:
        """Process payroll for all active employees"""
        active_employees = self.db.query(Employee).filter(Employee.status == EmployeeStatus.ACTIVE).all()
        
        processed = 0
        total_amount = 0
        
        for employee in active_employees:
            try:
                payroll = await self.calculate_payroll(employee.id, month, year)
                processed += 1
                total_amount += payroll.net_salary
            except Exception as e:
                # Log error and continue with other employees
                print(f"Error processing payroll for employee {employee.id}: {str(e)}")
        
        return {
            "processed": processed,
            "total_amount": total_amount,
            "month": month,
            "year": year
        }
