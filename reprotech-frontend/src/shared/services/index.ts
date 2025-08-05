// Shared Services Index
// Centralized exports for all shared services to avoid duplication

export { notificationService } from './notificationService';
export { inventoryIntegrationService } from './inventoryIntegrationService';
export { procurementService } from './procurementService';

// Re-export types for services
export type { NotificationService } from './notificationService';
export type { InventoryIntegrationService } from './inventoryIntegrationService';
export type { ProcurementService } from './procurementService';

// Re-export commonly used types
export type { 
  NotificationBase, 
  HRNotification, 
  ProcurementNotification, 
  InventoryNotification, 
  ReproductionNotification, 
  FinanceNotification, 
  TenderNotification 
} from './notificationService';

export type { 
  InventoryItem, 
  ChemicalInventoryItem, 
  StockDeduction, 
  ProcedureKit, 
  KitItem, 
  ProcedureTemplate, 
  AutoDeductionResult 
} from './inventoryIntegrationService';

export type { 
  PurchaseRequest, 
  PurchaseOrder, 
  Supplier, 
  Invoice, 
  Payment, 
  StockReceipt, 
  ProcurementAnalytics 
} from './procurementService'; 