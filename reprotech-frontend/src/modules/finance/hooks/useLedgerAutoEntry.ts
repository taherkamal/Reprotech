import { useCallback } from 'react';
import { LedgerEntry } from '../types/ledgerTypes';
import { ledgerService } from '../services/ledgerService';
import { costCenterService } from '../services/costCenterService';

// Mock types for integration - these would come from other modules
interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  serviceType: string;
  date: string;
  dueDate: string;
  status: 'Pending' | 'Paid' | 'Overdue';
  description: string;
}

interface Payment {
  id: string;
  paymentNumber: string;
  entityId: string;
  entityName: string;
  entityType: 'Customer' | 'Supplier';
  amount: number;
  paymentMethod: string;
  date: string;
  description: string;
  relatedInvoiceId?: string;
}

interface ServiceTransaction {
  id: string;
  serviceType: 'IVF' | 'ICSI' | 'Embryo Transfer' | 'Ultrasound' | 'Blood Analysis' | 'Hormone Sales';
  customerId: string;
  customerName: string;
  amount: number;
  date: string;
  description: string;
  animalId?: string;
  animalTag?: string;
  technician?: string;
  status: 'Completed' | 'Pending' | 'Cancelled';
}

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  amount: number;
  date: string;
  description: string;
  items: string[];
  status: 'Pending' | 'Received' | 'Cancelled';
}

export const useLedgerAutoEntry = () => {
  const postInvoiceToLedger = useCallback(async (invoice: Invoice): Promise<LedgerEntry> => {
    try {
      // Get cost center for the service
      const costCenterId = await costCenterService.getCostCenterForService(invoice.serviceType);
      
      // Create ledger entry from invoice
      const ledgerEntry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'> = {
        date: invoice.date,
        entityType: 'Customer',
        entityName: invoice.customerName,
        reference: invoice.invoiceNumber,
        service: invoice.serviceType,
        description: `${invoice.description} - ${invoice.serviceType}`,
        debit: invoice.amount,
        credit: 0,
        balance: invoice.amount,
        dueDate: invoice.dueDate,
        status: invoice.status === 'Paid' ? 'Paid' : 'Pending'
      };

      // Add to ledger
      const createdEntry = await ledgerService.addLedgerEntry(ledgerEntry);

      // Assign cost center if available
      if (costCenterId) {
        await costCenterService.assignCostCenterToEntry(createdEntry.id, costCenterId);
        await costCenterService.updateBudgetSpent(costCenterId, invoice.amount);
      }

      console.log(`✅ Invoice ${invoice.invoiceNumber} posted to ledger:`, createdEntry);
      return createdEntry;

    } catch (error) {
      console.error('Error posting invoice to ledger:', error);
      throw error;
    }
  }, []);

  const postPaymentToLedger = useCallback(async (payment: Payment): Promise<LedgerEntry> => {
    try {
      // Determine debit/credit based on entity type
      const isCustomerPayment = payment.entityType === 'Customer';
      
      const ledgerEntry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'> = {
        date: payment.date,
        entityType: payment.entityType,
        entityName: payment.entityName,
        reference: payment.paymentNumber,
        service: 'Payment',
        description: `${payment.description} - ${payment.paymentMethod}`,
        debit: isCustomerPayment ? 0 : payment.amount,  // Supplier payment is debit
        credit: isCustomerPayment ? payment.amount : 0, // Customer payment is credit
        balance: 0, // Will be calculated by service
        status: 'Paid'
      };

      // Add to ledger
      const createdEntry = await ledgerService.addLedgerEntry(ledgerEntry);

      // If payment is related to an invoice, try to update the invoice status
      if (payment.relatedInvoiceId) {
        // In a real implementation, this would update the related invoice
        console.log(`Payment ${payment.paymentNumber} linked to invoice ${payment.relatedInvoiceId}`);
      }

      console.log(`✅ Payment ${payment.paymentNumber} posted to ledger:`, createdEntry);
      return createdEntry;

    } catch (error) {
      console.error('Error posting payment to ledger:', error);
      throw error;
    }
  }, []);

  const postServiceToLedger = useCallback(async (service: ServiceTransaction): Promise<LedgerEntry> => {
    try {
      // Get cost center for the service
      const costCenterId = await costCenterService.getCostCenterForService(service.serviceType);
      
      // Create service revenue entry
      const ledgerEntry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'> = {
        date: service.date,
        entityType: 'Customer',
        entityName: service.customerName,
        reference: `SVC-${service.id}`,
        service: service.serviceType,
        description: `${service.description}${service.animalTag ? ` - Animal: ${service.animalTag}` : ''}${service.technician ? ` - Tech: ${service.technician}` : ''}`,
        debit: service.amount,
        credit: 0,
        balance: service.amount,
        dueDate: service.date, // Services are typically due immediately
        status: service.status === 'Completed' ? 'Pending' : 'Pending'
      };

      // Add to ledger
      const createdEntry = await ledgerService.addLedgerEntry(ledgerEntry);

      // Assign cost center if available
      if (costCenterId) {
        await costCenterService.assignCostCenterToEntry(createdEntry.id, costCenterId);
        await costCenterService.updateBudgetSpent(costCenterId, service.amount);
      }

      console.log(`✅ Service ${service.serviceType} posted to ledger:`, createdEntry);
      return createdEntry;

    } catch (error) {
      console.error('Error posting service to ledger:', error);
      throw error;
    }
  }, []);

  const postPurchaseOrderToLedger = useCallback(async (purchaseOrder: PurchaseOrder): Promise<LedgerEntry> => {
    try {
      // Get cost center for procurement (typically admin or operations)
      const costCenterId = await costCenterService.getCostCenterForService('Procurement') || 'CC-006'; // Default to admin
      
      const ledgerEntry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'> = {
        date: purchaseOrder.date,
        entityType: 'Supplier',
        entityName: purchaseOrder.supplierName,
        reference: purchaseOrder.poNumber,
        service: 'Purchase Order',
        description: `${purchaseOrder.description} - Items: ${purchaseOrder.items.join(', ')}`,
        debit: 0,
        credit: purchaseOrder.amount,
        balance: -purchaseOrder.amount,
        dueDate: purchaseOrder.date,
        status: purchaseOrder.status === 'Received' ? 'Pending' : 'Pending'
      };

      // Add to ledger
      const createdEntry = await ledgerService.addLedgerEntry(ledgerEntry);

      // Assign cost center
      await costCenterService.assignCostCenterToEntry(createdEntry.id, costCenterId);
      await costCenterService.updateBudgetSpent(costCenterId, purchaseOrder.amount);

      console.log(`✅ Purchase Order ${purchaseOrder.poNumber} posted to ledger:`, createdEntry);
      return createdEntry;

    } catch (error) {
      console.error('Error posting purchase order to ledger:', error);
      throw error;
    }
  }, []);

  // Batch posting for multiple transactions
  const postMultipleInvoicesToLedger = useCallback(async (invoices: Invoice[]): Promise<LedgerEntry[]> => {
    const results: LedgerEntry[] = [];
    
    for (const invoice of invoices) {
      try {
        const entry = await postInvoiceToLedger(invoice);
        results.push(entry);
      } catch (error) {
        console.error(`Failed to post invoice ${invoice.invoiceNumber}:`, error);
        // Continue with other invoices
      }
    }
    
    return results;
  }, [postInvoiceToLedger]);

  const postMultiplePaymentsToLedger = useCallback(async (payments: Payment[]): Promise<LedgerEntry[]> => {
    const results: LedgerEntry[] = [];
    
    for (const payment of payments) {
      try {
        const entry = await postPaymentToLedger(payment);
        results.push(entry);
      } catch (error) {
        console.error(`Failed to post payment ${payment.paymentNumber}:`, error);
        // Continue with other payments
      }
    }
    
    return results;
  }, [postPaymentToLedger]);

  const postMultipleServicesToLedger = useCallback(async (services: ServiceTransaction[]): Promise<LedgerEntry[]> => {
    const results: LedgerEntry[] = [];
    
    for (const service of services) {
      try {
        const entry = await postServiceToLedger(service);
        results.push(entry);
      } catch (error) {
        console.error(`Failed to post service ${service.id}:`, error);
        // Continue with other services
      }
    }
    
    return results;
  }, [postServiceToLedger]);

  // Utility functions
  const reverseEntry = useCallback(async (entryId: string, reason: string): Promise<LedgerEntry> => {
    try {
      const originalEntry = await ledgerService.getAllEntries().then(entries => 
        entries.find(e => e.id === entryId)
      );
      
      if (!originalEntry) {
        throw new Error(`Entry with ID ${entryId} not found`);
      }

      // Create reverse entry
      const reverseEntry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'> = {
        date: new Date().toISOString().split('T')[0],
        entityType: originalEntry.entityType,
        entityName: originalEntry.entityName,
        reference: `REV-${originalEntry.reference}`,
        service: originalEntry.service,
        description: `REVERSAL: ${reason} - Original: ${originalEntry.description}`,
        debit: originalEntry.credit, // Swap debit/credit
        credit: originalEntry.debit,
        balance: 0, // Will be calculated
        status: 'Paid'
      };

      const createdReverseEntry = await ledgerService.addLedgerEntry(reverseEntry);
      console.log(`✅ Entry ${entryId} reversed:`, createdReverseEntry);
      return createdReverseEntry;

    } catch (error) {
      console.error('Error reversing entry:', error);
      throw error;
    }
  }, []);

  const updateEntryStatus = useCallback(async (entryId: string, status: 'Paid' | 'Pending' | 'Overdue'): Promise<LedgerEntry> => {
    try {
      const updatedEntry = await ledgerService.updateLedgerEntry(entryId, { status });
      console.log(`✅ Entry ${entryId} status updated to ${status}:`, updatedEntry);
      return updatedEntry;
    } catch (error) {
      console.error('Error updating entry status:', error);
      throw error;
    }
  }, []);

  // Auto-posting configuration
  const configureAutoPosting = useCallback((config: {
    invoicesEnabled: boolean;
    paymentsEnabled: boolean;
    servicesEnabled: boolean;
    purchaseOrdersEnabled: boolean;
  }) => {
    // In a real implementation, this would store configuration
    localStorage.setItem('ledger_auto_posting_config', JSON.stringify(config));
    console.log('Auto-posting configuration updated:', config);
  }, []);

  const getAutoPostingConfig = useCallback(() => {
    try {
      const config = localStorage.getItem('ledger_auto_posting_config');
      return config ? JSON.parse(config) : {
        invoicesEnabled: true,
        paymentsEnabled: true,
        servicesEnabled: true,
        purchaseOrdersEnabled: true
      };
    } catch (error) {
      console.error('Error loading auto-posting config:', error);
      return {
        invoicesEnabled: true,
        paymentsEnabled: true,
        servicesEnabled: true,
        purchaseOrdersEnabled: true
      };
    }
  }, []);

  return {
    // Single entry posting
    postInvoiceToLedger,
    postPaymentToLedger,
    postServiceToLedger,
    postPurchaseOrderToLedger,
    
    // Batch posting
    postMultipleInvoicesToLedger,
    postMultiplePaymentsToLedger,
    postMultipleServicesToLedger,
    
    // Utility functions
    reverseEntry,
    updateEntryStatus,
    
    // Configuration
    configureAutoPosting,
    getAutoPostingConfig
  };
};

export default useLedgerAutoEntry; 