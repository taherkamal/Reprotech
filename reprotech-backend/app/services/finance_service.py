"""
Finance service module.

This module provides business logic for financial management including
invoicing, payments, cost centers, service costing, and inter-module integration.
"""

import logging
from datetime import datetime, date, timedelta
from typing import Optional, List, Dict, Any, Tuple
from uuid import UUID
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, desc, asc
from sqlalchemy.orm import selectinload
from sqlalchemy.exc import IntegrityError

# Temporarily commented out due to foreign key schema conflicts
# from app.models.finance import (
#     Invoice, InvoiceLine, Payment, CostCenter, ServiceCost,
#     ChartOfAccounts, ModuleIntegration,
#     InvoiceStatus, PaymentStatus, ModuleSource
# )
from app.models.customer import Customer
from app.models.animal import Animal
from app.schemas.finance import (
    InvoiceCreate, InvoiceUpdate, PaymentCreate, PaymentUpdate,
    CostCenterCreate, CostCenterUpdate, ServiceCostCreate, ServiceCostUpdate,
    ChartOfAccountsCreate, ChartOfAccountsUpdate,
    ModuleIntegrationCreate, ModuleIntegrationUpdate,
    FinancialDashboard, CrossModuleAnalytics, FinanceFilters
)

logger = logging.getLogger(__name__)


class FinanceService:
    """Service class for financial management operations."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    # ====================================
    # INVOICE MANAGEMENT
    # ====================================
    
    async def generate_invoice_number(self) -> str:
        """Generate unique invoice number."""
        year = datetime.now().year
        
        # Count existing invoices for this year
        pattern = f"INV-{year}-%"
        result = await self.db.execute(
            select(func.count(Invoice.id))
            .where(Invoice.invoice_number.like(pattern))
        )
        count = result.scalar() or 0
        next_seq = count + 1
        
        return f"INV-{year}-{next_seq:06d}"
    
    async def create_invoice(
        self, 
        invoice_data: InvoiceCreate,
        created_by: Optional[str] = None
    ) -> Invoice:
        """Create a new invoice with line items."""
        try:
            # Generate invoice number
            invoice_number = await self.generate_invoice_number()
            
            # Create invoice data dict
            invoice_dict = invoice_data.model_dump(exclude={'lines'})
            invoice_dict['invoice_number'] = invoice_number
            invoice_dict['created_by'] = created_by
            
            # Create invoice
            invoice = Invoice(**invoice_dict)
            self.db.add(invoice)
            
            # Flush to get invoice ID
            await self.db.flush()
            
            # Create invoice lines
            for line_data in invoice_data.lines:
                line_dict = line_data.model_dump()
                line_dict['invoice_id'] = invoice.id
                line = InvoiceLine(**line_dict)
                self.db.add(line)
            
            await self.db.commit()
            await self.db.refresh(invoice)
            
            # Update cost center spent amount
            if invoice.cost_center_id:
                await self._update_cost_center_spent(invoice.cost_center_id, invoice.total_amount)
            
            logger.info(f"Invoice created: {invoice.invoice_number}")
            return invoice
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating invoice: {e}")
            raise
    
    async def get_invoice(self, invoice_id: UUID) -> Optional[Invoice]:
        """Get invoice by ID with all relationships."""
        result = await self.db.execute(
            select(Invoice)
            .options(
                selectinload(Invoice.lines),
                selectinload(Invoice.customer),
                selectinload(Invoice.cost_center),
                selectinload(Invoice.payments)
            )
            .where(Invoice.id == invoice_id)
        )
        return result.scalar_one_or_none()
    
    async def search_invoices(
        self,
        filters: FinanceFilters,
        page: int = 1,
        page_size: int = 25
    ) -> Tuple[List[Invoice], int]:
        """Search invoices with filters and pagination."""
        query = select(Invoice).options(
            selectinload(Invoice.lines),
            selectinload(Invoice.customer),
            selectinload(Invoice.cost_center)
        )
        
        conditions = []
        
        # Apply filters
        if filters.start_date:
            conditions.append(Invoice.invoice_date >= filters.start_date)
        
        if filters.end_date:
            conditions.append(Invoice.invoice_date <= filters.end_date)
            
        if filters.customer_id:
            conditions.append(Invoice.customer_id == filters.customer_id)
            
        if filters.cost_center_id:
            conditions.append(Invoice.cost_center_id == filters.cost_center_id)
            
        if filters.status:
            conditions.append(Invoice.status == filters.status)
            
        if filters.module_source:
            conditions.append(Invoice.source_module == filters.module_source)
            
        if filters.currency:
            conditions.append(Invoice.currency == filters.currency)
        
        # Apply conditions
        if conditions:
            query = query.where(and_(*conditions))
        
        # Get total count
        count_query = select(func.count(Invoice.id))
        if conditions:
            count_query = count_query.where(and_(*conditions))
        
        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0
        
        # Apply pagination and ordering
        query = query.order_by(desc(Invoice.created_at))
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)
        
        # Execute query
        result = await self.db.execute(query)
        invoices = result.scalars().all()
        
        return invoices, total
    
    async def update_invoice(
        self,
        invoice_id: UUID,
        invoice_data: InvoiceUpdate
    ) -> Optional[Invoice]:
        """Update invoice."""
        invoice = await self.get_invoice(invoice_id)
        if not invoice:
            return None
        
        update_data = invoice_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(invoice, field, value)
        
        invoice.updated_at = datetime.utcnow()
        await self.db.commit()
        await self.db.refresh(invoice)
        
        return invoice
    
    # ====================================
    # PAYMENT MANAGEMENT
    # ====================================
    
    async def generate_payment_number(self) -> str:
        """Generate unique payment number."""
        year = datetime.now().year
        
        # Count existing payments for this year
        pattern = f"PAY-{year}-%"
        result = await self.db.execute(
            select(func.count(Payment.id))
            .where(Payment.payment_number.like(pattern))
        )
        count = result.scalar() or 0
        next_seq = count + 1
        
        return f"PAY-{year}-{next_seq:06d}"
    
    async def create_payment(
        self,
        payment_data: PaymentCreate,
        created_by: Optional[str] = None
    ) -> Payment:
        """Create a new payment."""
        try:
            # Generate payment number
            payment_number = await self.generate_payment_number()
            
            # Create payment
            payment_dict = payment_data.model_dump()
            payment_dict['payment_number'] = payment_number
            payment_dict['created_by'] = created_by
            
            payment = Payment(**payment_dict)
            self.db.add(payment)
            
            # Update invoice paid amount
            invoice = await self.get_invoice(payment_data.invoice_id)
            if invoice:
                invoice.paid_amount += payment_data.amount
                # Update invoice status based on payment
                if invoice.paid_amount >= invoice.total_amount:
                    invoice.status = InvoiceStatus.PAID
                elif invoice.paid_amount > 0:
                    invoice.status = InvoiceStatus.PARTIAL
            
            await self.db.commit()
            await self.db.refresh(payment)
            
            logger.info(f"Payment created: {payment.payment_number}")
            return payment
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating payment: {e}")
            raise
    
    # ====================================
    # COST CENTER MANAGEMENT
    # ====================================
    
    async def create_cost_center(
        self,
        cost_center_data: CostCenterCreate
    ) -> CostCenter:
        """Create a new cost center."""
        try:
            cost_center = CostCenter(**cost_center_data.model_dump())
            self.db.add(cost_center)
            await self.db.commit()
            await self.db.refresh(cost_center)
            
            logger.info(f"Cost center created: {cost_center.code}")
            return cost_center
            
        except IntegrityError as e:
            await self.db.rollback()
            logger.error(f"Database integrity error creating cost center: {e}")
            raise ValueError("Cost center with this code already exists")
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating cost center: {e}")
            raise
    
    async def get_cost_centers(
        self,
        is_active: Optional[bool] = None
    ) -> List[CostCenter]:
        """Get all cost centers."""
        query = select(CostCenter).options(
            selectinload(CostCenter.service_costs),
            selectinload(CostCenter.invoices)
        )
        
        if is_active is not None:
            query = query.where(CostCenter.is_active == is_active)
        
        result = await self.db.execute(query.order_by(CostCenter.name))
        return result.scalars().all()
    
    async def _update_cost_center_spent(
        self,
        cost_center_id: UUID,
        amount: Decimal
    ) -> None:
        """Update cost center spent amount."""
        result = await self.db.execute(
            select(CostCenter).where(CostCenter.id == cost_center_id)
        )
        cost_center = result.scalar_one_or_none()
        
        if cost_center:
            cost_center.current_spent += amount
            await self.db.commit()
    
    # ====================================
    # SERVICE COST MANAGEMENT
    # ====================================
    
    async def create_service_cost(
        self,
        service_data: ServiceCostCreate
    ) -> ServiceCost:
        """Create a new service cost."""
        try:
            service = ServiceCost(**service_data.model_dump())
            self.db.add(service)
            await self.db.commit()
            await self.db.refresh(service)
            
            logger.info(f"Service cost created: {service.service_code}")
            return service
            
        except IntegrityError as e:
            await self.db.rollback()
            logger.error(f"Database integrity error creating service cost: {e}")
            raise ValueError("Service with this code already exists")
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating service cost: {e}")
            raise
    
    async def get_service_costs(
        self,
        module_source: Optional[ModuleSource] = None,
        is_active: Optional[bool] = None
    ) -> List[ServiceCost]:
        """Get service costs with optional filtering."""
        query = select(ServiceCost).options(
            selectinload(ServiceCost.cost_center)
        )
        
        conditions = []
        if module_source:
            conditions.append(ServiceCost.source_module == module_source)
        if is_active is not None:
            conditions.append(ServiceCost.is_active == is_active)
        
        if conditions:
            query = query.where(and_(*conditions))
        
        result = await self.db.execute(query.order_by(ServiceCost.service_name))
        return result.scalars().all()
    
    # ====================================
    # MODULE INTEGRATION
    # ====================================
    
    async def create_module_integration(
        self,
        integration_data: ModuleIntegrationCreate
    ) -> ModuleIntegration:
        """Create or update module integration configuration."""
        try:
            # Check if integration already exists
            existing_result = await self.db.execute(
                select(ModuleIntegration)
                .where(ModuleIntegration.module_source == integration_data.module_source)
            )
            existing = existing_result.scalar_one_or_none()
            
            if existing:
                # Update existing
                update_data = integration_data.model_dump(exclude_unset=True)
                for field, value in update_data.items():
                    setattr(existing, field, value)
                existing.updated_at = datetime.utcnow()
                await self.db.commit()
                await self.db.refresh(existing)
                return existing
            else:
                # Create new
                integration = ModuleIntegration(**integration_data.model_dump())
                self.db.add(integration)
                await self.db.commit()
                await self.db.refresh(integration)
                return integration
                
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating module integration: {e}")
            raise
    
    async def get_module_integrations(self) -> List[ModuleIntegration]:
        """Get all module integrations."""
        result = await self.db.execute(
            select(ModuleIntegration)
            .options(selectinload(ModuleIntegration.default_cost_center))
            .order_by(ModuleIntegration.module_source)
        )
        return result.scalars().all()
    
    async def update_module_integration_sync_status(
        self,
        module_source: ModuleSource,
        status: str,
        last_sync_at: Optional[datetime] = None
    ) -> None:
        """Update module integration sync status."""
        result = await self.db.execute(
            select(ModuleIntegration)
            .where(ModuleIntegration.module_source == module_source)
        )
        integration = result.scalar_one_or_none()
        
        if integration:
            integration.sync_status = status
            if last_sync_at:
                integration.last_sync_at = last_sync_at
            integration.updated_at = datetime.utcnow()
            await self.db.commit()
    
    # ====================================
    # INTER-MODULE INTEGRATION SERVICES
    # ====================================
    
    async def create_integrated_invoice(
        self,
        module_source: ModuleSource,
        source_reference_id: str,
        customer_id: UUID,
        animal_id: Optional[UUID] = None,
        service_code: Optional[str] = None,
        description: str = "",
        quantity: Decimal = Decimal("1"),
        created_by: Optional[str] = None
    ) -> Invoice:
        """Create invoice from module integration."""
        try:
            # Get module integration config
            integration_result = await self.db.execute(
                select(ModuleIntegration)
                .where(ModuleIntegration.module_source == module_source)
            )
            integration = integration_result.scalar_one_or_none()
            
            if not integration or not integration.is_enabled:
                raise ValueError(f"Module integration for {module_source} is not enabled")
            
            # Get service cost
            service = None
            if service_code:
                service_result = await self.db.execute(
                    select(ServiceCost)
                    .where(ServiceCost.service_code == service_code)
                )
                service = service_result.scalar_one_or_none()
            
            if not service:
                raise ValueError(f"Service not found: {service_code}")
            
            # Calculate amounts
            unit_price = service.final_price
            
            # Apply species multiplier if animal is provided
            if animal_id:
                animal_result = await self.db.execute(
                    select(Animal).options(selectinload(Animal.species))
                    .where(Animal.id == animal_id)
                )
                animal = animal_result.scalar_one_or_none()
                
                if animal and service.species_multipliers:
                    species_code = animal.species.code
                    multiplier = service.species_multipliers.get(species_code, 1.0)
                    unit_price = unit_price * Decimal(str(multiplier))
            
            line_total = unit_price * quantity
            tax_amount = line_total * Decimal("0.15")  # 15% VAT
            total_amount = line_total + tax_amount
            
            # Create invoice
            invoice_data = {
                'customer_id': customer_id,
                'invoice_date': date.today(),
                'due_date': date.today() + timedelta(days=30),
                'subtotal': line_total,
                'tax_amount': tax_amount,
                'total_amount': total_amount,
                'cost_center_id': integration.default_cost_center_id,
                'source_module': module_source,
                'source_reference_id': source_reference_id,
                'notes': f"Automatically generated from {module_source}"
            }
            
            # Generate invoice number
            invoice_number = await self.generate_invoice_number()
            invoice_data['invoice_number'] = invoice_number
            invoice_data['created_by'] = created_by
            
            invoice = Invoice(**invoice_data)
            self.db.add(invoice)
            await self.db.flush()
            
            # Create invoice line
            line_data = {
                'invoice_id': invoice.id,
                'service_id': service.id,
                'description': description or service.service_name,
                'quantity': quantity,
                'unit_price': unit_price,
                'line_total': line_total,
                'source_module': module_source,
                'source_reference_id': source_reference_id,
                'animal_id': animal_id
            }
            
            line = InvoiceLine(**line_data)
            self.db.add(line)
            
            await self.db.commit()
            await self.db.refresh(invoice)
            
            # Update cost center spent amount
            if invoice.cost_center_id:
                await self._update_cost_center_spent(invoice.cost_center_id, invoice.total_amount)
            
            # Update integration sync status
            await self.update_module_integration_sync_status(
                module_source, "CONNECTED", datetime.utcnow()
            )
            
            logger.info(f"Integrated invoice created: {invoice.invoice_number} from {module_source}")
            return invoice
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating integrated invoice: {e}")
            raise
    
    # ====================================
    # DASHBOARD AND ANALYTICS
    # ====================================
    
    async def get_financial_dashboard(
        self,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ) -> FinancialDashboard:
        """Generate financial dashboard data."""
        if not start_date:
            start_date = date.today().replace(day=1)  # First day of current month
        if not end_date:
            end_date = date.today()
        
        # Total revenue
        revenue_result = await self.db.execute(
            select(func.sum(Invoice.total_amount))
            .where(
                and_(
                    Invoice.invoice_date >= start_date,
                    Invoice.invoice_date <= end_date,
                    Invoice.status.in_([InvoiceStatus.PAID, InvoiceStatus.PARTIAL])
                )
            )
        )
        total_revenue = revenue_result.scalar() or Decimal("0")
        
        # Outstanding invoices
        outstanding_result = await self.db.execute(
            select(func.sum(Invoice.total_amount - Invoice.paid_amount))
            .where(
                and_(
                    Invoice.invoice_date >= start_date,
                    Invoice.invoice_date <= end_date,
                    Invoice.status.in_([InvoiceStatus.SENT, InvoiceStatus.PARTIAL, InvoiceStatus.OVERDUE])
                )
            )
        )
        outstanding_invoices = outstanding_result.scalar() or Decimal("0")
        
        # Invoice counts by status
        status_counts = {}
        for status in [InvoiceStatus.PAID, InvoiceStatus.SENT, InvoiceStatus.OVERDUE]:
            count_result = await self.db.execute(
                select(func.count(Invoice.id))
                .where(
                    and_(
                        Invoice.invoice_date >= start_date,
                        Invoice.invoice_date <= end_date,
                        Invoice.status == status
                    )
                )
            )
            status_counts[status.value] = count_result.scalar() or 0
        
        return FinancialDashboard(
            total_revenue=total_revenue,
            total_expenses=Decimal("0"),  # Would need expense tracking
            net_income=total_revenue,
            outstanding_invoices=outstanding_invoices,
            paid_invoices_count=status_counts.get('PAID', 0),
            pending_invoices_count=status_counts.get('SENT', 0),
            overdue_invoices_count=status_counts.get('OVERDUE', 0),
            monthly_revenue=[],  # Would need monthly breakdown
            top_customers=[],  # Would need customer analysis
            cost_center_performance=[],  # Would need cost center analysis
            recent_transactions=[]  # Would need recent transaction data
        )
    
    async def get_cross_module_analytics(
        self,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ) -> CrossModuleAnalytics:
        """Generate cross-module analytics."""
        if not start_date:
            start_date = date.today().replace(day=1)
        if not end_date:
            end_date = date.today()
        
        # Module revenue breakdown
        module_revenue = {}
        for module in ModuleSource:
            revenue_result = await self.db.execute(
                select(func.sum(Invoice.total_amount))
                .where(
                    and_(
                        Invoice.source_module == module,
                        Invoice.invoice_date >= start_date,
                        Invoice.invoice_date <= end_date,
                        Invoice.status == InvoiceStatus.PAID
                    )
                )
            )
            module_revenue[module.value] = revenue_result.scalar() or Decimal("0")
        
        # Animal-related revenue
        animal_revenue_result = await self.db.execute(
            select(func.sum(Invoice.total_amount))
            .join(InvoiceLine)
            .where(
                and_(
                    InvoiceLine.animal_id.isnot(None),
                    Invoice.invoice_date >= start_date,
                    Invoice.invoice_date <= end_date,
                    Invoice.status == InvoiceStatus.PAID
                )
            )
        )
        animal_related_revenue = animal_revenue_result.scalar() or Decimal("0")
        
        return CrossModuleAnalytics(
            module_revenue_breakdown=module_revenue,
            service_type_performance={},  # Would need service type analysis
            animal_related_revenue=animal_related_revenue,
            customer_lifetime_value={},  # Would need customer analysis
            integration_health={}  # Would need integration health analysis
        ) 