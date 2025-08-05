"""
Pydantic schemas package.
"""

from app.schemas.animal import (
    # Species
    Species, SpeciesCreate, SpeciesUpdate,
    # Breed
    Breed, BreedCreate, BreedUpdate,
    # Branch
    Branch, BranchCreate, BranchUpdate,
    # Internal Number
    InternalNumber, InternalNumberCreate, InternalNumberUpdate,
    # Animal
    Animal, AnimalCreate, AnimalUpdate, AnimalSummary,
    # Utilities
    AnimalSearchParams, PaginatedResponse
)

from app.schemas.customer import (
    # Customer Contact
    CustomerContact, CustomerContactCreate, CustomerContactUpdate,
    # Customer
    Customer, CustomerCreate, CustomerUpdate, CustomerSummary,
    # Search and Filter
    CustomerFilter, CustomerSearchResult, CustomerStats
)

# Temporarily disabled due to foreign key schema conflicts
# from app.schemas.finance import (
#     # Chart of Accounts
#     ChartOfAccounts, ChartOfAccountsCreate, ChartOfAccountsUpdate,
#     # Cost Centers
#     CostCenter, CostCenterCreate, CostCenterUpdate,
#     # Service Costs
#     ServiceCost, ServiceCostCreate, ServiceCostUpdate,
#     # Invoices
#     Invoice, InvoiceCreate, InvoiceUpdate, InvoiceLine, InvoiceLineCreate, InvoiceLineUpdate,
#     # Payments
#     Payment, PaymentCreate, PaymentUpdate,
#     # Module Integration
#     ModuleIntegration, ModuleIntegrationCreate, ModuleIntegrationUpdate,
#     # Analytics
#     FinancialDashboard, CrossModuleAnalytics, FinanceFilters
# )

__all__ = [
    # Species
    "Species", "SpeciesCreate", "SpeciesUpdate",
    # Breed
    "Breed", "BreedCreate", "BreedUpdate",
    # Branch
    "Branch", "BranchCreate", "BranchUpdate",
    # Internal Number
    "InternalNumber", "InternalNumberCreate", "InternalNumberUpdate",
    # Animal
    "Animal", "AnimalCreate", "AnimalUpdate", "AnimalSummary",
    # Customer Contact
    "CustomerContact", "CustomerContactCreate", "CustomerContactUpdate",
    # Customer
    "Customer", "CustomerCreate", "CustomerUpdate", "CustomerSummary",
    # Search and Filter
    "CustomerFilter", "CustomerSearchResult", "CustomerStats",
    # Finance schemas - temporarily disabled due to foreign key conflicts
    # "ChartOfAccounts", "ChartOfAccountsCreate", "ChartOfAccountsUpdate",
    # "CostCenter", "CostCenterCreate", "CostCenterUpdate",
    # "ServiceCost", "ServiceCostCreate", "ServiceCostUpdate",
    # "Invoice", "InvoiceCreate", "InvoiceUpdate", "InvoiceLine", "InvoiceLineCreate", "InvoiceLineUpdate",
    # "Payment", "PaymentCreate", "PaymentUpdate",
    # "ModuleIntegration", "ModuleIntegrationCreate", "ModuleIntegrationUpdate",
    # "FinancialDashboard", "CrossModuleAnalytics", "FinanceFilters",
    # Utilities
    "AnimalSearchParams", "PaginatedResponse"
] 