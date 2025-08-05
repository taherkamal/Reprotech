import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertTriangle,
  TrendingUp,
  Package,
  CreditCard,
  FileText,
  Users,
  Calendar,
  DollarSign,
  Star,
  ArrowRight,
  Receipt,
  Archive,
  Truck
} from 'lucide-react';
import { ProcurementService } from '@/shared/services/procurementService';
import { notificationService } from '@/shared/services/notificationService';
import { 
  PurchaseRequest, 
  PurchaseOrder, 
  Invoice, 
  Payment, 
  StockReceipt,
  Supplier,
  ProcurementAnalytics,
  ProcurementSettings
} from '@/shared/services/procurementService';
import { 
  PurchaseRequest as ModulePurchaseRequest,
  PurchaseOrder as ModulePurchaseOrder,
  Invoice as ModuleInvoice,
  Payment as ModulePayment,
  StockReceipt as ModuleStockReceipt
} from '../types/procurementTypes';
import { PurchaseRequestForm } from '../components/PurchaseRequestForm';
import PurchaseOrderForm from '../components/PurchaseOrderForm';
import SupplierForm from '../components/SupplierForm';
import { InvoiceDetailModal } from '../components/InvoiceDetailModal';
import { PaymentDetailModal } from '../components/PaymentDetailModal';
import { StockReceiptDetailModal } from '../components/StockReceiptDetailModal';
import { ApprovalWorkflowManager } from '../components/ApprovalWorkflowManager';
import { useNotifications } from '@/components/notifications/NotificationProvider';
import { 
  loadSuppliers, 
  filterSuppliers, 
  sortSuppliers, 
  deleteSupplier,
  updateSupplier,
  getSupplierAnalytics,
  bulkUpdateSupplierStatus
} from '../services/supplierService';
import { 
  Supplier as LocalSupplier, 
  SupplierFilter, 
  SupplierSortOptions 
} from '../types/supplierTypes';
import { SUPPLIER_CATEGORIES } from '../constants/procurementKeys';

export const ProcurementManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const mainNotifications = useNotifications();
  
  // Data states - original procurement data
  const [purchaseRequests, setPurchaseRequests] = useState<ModulePurchaseRequest[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<ModulePurchaseOrder[]>([]);
  const [analytics, setAnalytics] = useState<ProcurementAnalytics | null>(null);
  const [invoices, setInvoices] = useState<ModuleInvoice[]>([]);
  const [payments, setPayments] = useState<ModulePayment[]>([]);
  const [stockReceipts, setStockReceipts] = useState<ModuleStockReceipt[]>([]);

  // New supplier management states
  const [localSuppliers, setLocalSuppliers] = useState<LocalSupplier[]>([]);
  const [supplierFilter, setSupplierFilter] = useState<SupplierFilter>({});
  const [supplierSort, setSupplierSort] = useState<SupplierSortOptions>({ field: 'name', direction: 'asc' });
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
  const [supplierAnalytics, setSupplierAnalytics] = useState<any>(null);

  // Purchase Order Form states
  const [showPOForm, setShowPOForm] = useState(false);
  const [localPurchaseOrders, setLocalPurchaseOrders] = useState<ModulePurchaseOrder[]>([]);

  // Invoice and Payment Form states
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [localInvoices, setLocalInvoices] = useState<ModuleInvoice[]>([]);
  const [localPayments, setLocalPayments] = useState<ModulePayment[]>([]);

  // Stock Receipt Form states
  const [showStockReceiptForm, setShowStockReceiptForm] = useState(false);
  const [localStockReceipts, setLocalStockReceipts] = useState<ModuleStockReceipt[]>([]);

  // Purchase Request Form states
  const [showPurchaseRequestForm, setShowPurchaseRequestForm] = useState(false);
  const [localPurchaseRequests, setLocalPurchaseRequests] = useState<ModulePurchaseRequest[]>([]);

  // Modal states
  const [showRequestDetailModal, setShowRequestDetailModal] = useState(false);
  const [showOrderDetailModal, setShowOrderDetailModal] = useState(false);
  const [showSupplierDetailModal, setShowSupplierDetailModal] = useState(false);
  const [showInvoiceDetailModal, setShowInvoiceDetailModal] = useState(false);
  const [showPaymentDetailModal, setShowPaymentDetailModal] = useState(false);
  const [showStockReceiptDetailModal, setShowStockReceiptDetailModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ModulePurchaseRequest | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<ModulePurchaseOrder | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<ModuleInvoice | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<ModulePayment | null>(null);
  const [selectedStockReceipt, setSelectedStockReceipt] = useState<ModuleStockReceipt | null>(null);

  // Load data on component mount
  useEffect(() => {
    loadAllData();
    loadSupplierData();
    loadLocalPurchaseOrders();
    loadLocalInvoices();
    loadLocalPayments();
    loadLocalStockReceipts();
    loadLocalPurchaseRequests();
  }, []);

  // Initialize procurement notification service with main app notifications
  useEffect(() => {
    // Initialize notification service (shared service handles this automatically)
    // No need for separate initialization as shared service is already integrated
  }, [mainNotifications]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [
        requestsData,
        ordersData,
        analyticsData,
        invoicesData,
        paymentsData,
        receiptsData
      ] = await Promise.all([
        ProcurementService.getInstance().getPurchaseRequests(),
        ProcurementService.getInstance().getPurchaseOrders(),
        ProcurementService.getInstance().getProcurementAnalytics(),
        ProcurementService.getInstance().getInvoices(),
        ProcurementService.getInstance().getPayments(),
        ProcurementService.getInstance().getStockReceipts()
      ]);

      setPurchaseRequests(requestsData);
      setPurchaseOrders(ordersData);
      setAnalytics(analyticsData);
      setInvoices(invoicesData);
      setPayments(paymentsData);
      setStockReceipts(receiptsData);
    } catch (error) {
      console.error('Error loading procurement data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSupplierData = () => {
    try {
      const suppliers = loadSuppliers();
      setLocalSuppliers(suppliers);
      
      const analytics = getSupplierAnalytics();
      setSupplierAnalytics(analytics);
    } catch (error) {
      console.error('Error loading supplier data:', error);
    }
  };

  const loadLocalPurchaseOrders = () => {
    try {
      const raw = localStorage.getItem('procurement_orders');
      if (raw) {
        const orders: ModulePurchaseOrder[] = JSON.parse(raw);
        setLocalPurchaseOrders(orders);
      }
    } catch (error) {
      console.error('Error loading local purchase orders:', error);
    }
  };

  const loadLocalInvoices = () => {
    try {
      const raw = localStorage.getItem('procurement_invoices');
      if (raw) {
        const invoices: ModuleInvoice[] = JSON.parse(raw);
        setLocalInvoices(invoices);
      }
    } catch (error) {
      console.error('Error loading local invoices:', error);
    }
  };

  const loadLocalPayments = () => {
    try {
      const raw = localStorage.getItem('procurement_payments');
      if (raw) {
        const payments: ModulePayment[] = JSON.parse(raw);
        setLocalPayments(payments);
      }
    } catch (error) {
      console.error('Error loading local payments:', error);
    }
  };

  const loadLocalStockReceipts = () => {
    try {
      const raw = localStorage.getItem('procurement_receipts');
      if (raw) {
        const receipts: ModuleStockReceipt[] = JSON.parse(raw);
        setLocalStockReceipts(receipts);
      }
    } catch (error) {
      console.error('Error loading local stock receipts:', error);
    }
  };

  const loadLocalPurchaseRequests = () => {
    try {
      const raw = localStorage.getItem('procurement_requests');
      if (raw) {
        const requests: ModulePurchaseRequest[] = JSON.parse(raw);
        setLocalPurchaseRequests(requests);
      }
    } catch (error) {
      console.error('Error loading local purchase requests:', error);
    }
  };

  // Action handlers
  const handleApproveRequest = async (requestId: string) => {
    try {
      await ProcurementService.getInstance().approvePurchaseRequest(requestId, 'Current User');
      await loadAllData();
    } catch (error) {
      console.error('Error approving request:', error);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      await ProcurementService.getInstance().rejectPurchaseRequest(requestId, 'Current User');
      await loadAllData();
    } catch (error) {
      console.error('Error rejecting request:', error);
    }
  };

  const handleCreateOrder = async (requestId: string, supplierId: string) => {
    try {
      await ProcurementService.getInstance().convertRequestToOrder(requestId, supplierId);
      await loadAllData();
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  // New supplier management handlers
  const handleSupplierAdded = (newSupplier: LocalSupplier) => {
    setLocalSuppliers(prev => [...prev, newSupplier]);
    setShowSupplierForm(false);
    loadSupplierData(); // Refresh analytics
  };

  const handleDeleteSupplier = (id: string) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      const success = deleteSupplier(id);
      if (success) {
        loadSupplierData();
      }
    }
  };

  const handleUpdateSupplierStatus = (id: string, status: 'active' | 'inactive' | 'pending') => {
    updateSupplier(id, (supplier) => ({
      ...supplier,
      status
    }));
    loadSupplierData();
  };

  const handleBulkStatusUpdate = (status: 'active' | 'inactive' | 'pending') => {
    if (selectedSuppliers.length === 0) return;
    
    bulkUpdateSupplierStatus(selectedSuppliers, status);
    setSelectedSuppliers([]);
    loadSupplierData();
  };

  const getFilteredAndSortedSuppliers = () => {
    const filtered = filterSuppliers({
      ...supplierFilter,
      searchTerm: searchTerm || undefined
    });
    return sortSuppliers(filtered, supplierSort);
  };

  const handlePOCreated = (newPO: ModulePurchaseOrder) => {
    setLocalPurchaseOrders(prev => [...prev, newPO]);
    setShowPOForm(false);
  };

  const handleInvoiceCreated = (newInvoice: ModuleInvoice) => {
    setLocalInvoices(prev => [...prev, newInvoice]);
    setShowInvoiceForm(false);
    // Refresh local purchase orders to reflect updated status
    loadLocalPurchaseOrders();
  };

  const handlePaymentCreated = (newPayment: ModulePayment) => {
    setLocalPayments(prev => [...prev, newPayment]);
    setShowPaymentForm(false);
    // Refresh local data to reflect updated statuses
    loadLocalPurchaseOrders();
    loadLocalInvoices();
  };

  const handleStockReceiptCreated = (newReceipt: ModuleStockReceipt) => {
    setLocalStockReceipts(prev => [...prev, newReceipt]);
    setShowStockReceiptForm(false);
    // Refresh local data to reflect updated statuses
    loadLocalPurchaseOrders();
  };

  const handlePurchaseRequestCreated = (newRequest: ModulePurchaseRequest) => {
    // Save to localStorage
    const existingRequests = localStorage.getItem('procurement_requests');
    const requests = existingRequests ? JSON.parse(existingRequests) : [];
    requests.push(newRequest);
    localStorage.setItem('procurement_requests', JSON.stringify(requests));
    
    setLocalPurchaseRequests(prev => [...prev, newRequest]);
    
    // Create notification for new request
    const totalAmount = newRequest.items.reduce((sum, item) => sum + (item.quantity * 100), 0); // Mock price calculation
    notificationService.createProcurementNotification({
      type: 'info',
      title: 'Purchase Request Submitted',
      message: `Request ${newRequest.id} has been submitted for approval`,
      category: 'request',
      urgency: 'normal',
      requestId: newRequest.id,
      amount: totalAmount,
      currency: 'USD',
      module: 'procurement',
      isRead: false
    });
    
    // Check if approval required for high value
    if (totalAmount > 10000) {
      notificationService.createProcurementNotification({
        type: 'warning',
        title: 'Approval Required',
        message: `High value purchase requires manager approval`,
        category: 'approval',
        urgency: 'high',
        requestId: newRequest.id,
        amount: totalAmount,
        currency: 'USD',
        module: 'procurement',
        isRead: false
      });
    }
    
    // Check if budget exceeded (mock budget limit)
    const budgetLimit = 50000;
    if (totalAmount > budgetLimit) {
      notificationService.createProcurementNotification({
        type: 'warning',
        title: 'Budget Exceeded',
        message: `Purchase request exceeds budget limit of $${budgetLimit}`,
        category: 'request',
        urgency: 'high',
        requestId: newRequest.id,
        amount: totalAmount,
        currency: 'USD',
        module: 'procurement',
        isRead: false
      });
    }
    
    setShowPurchaseRequestForm(false);
  };

  // Modal action handlers
  const handleViewRequest = (request: ModulePurchaseRequest) => {
    setSelectedRequest(request);
    setShowRequestDetailModal(true);
  };

  const handleEditRequest = (updatedRequest: ModulePurchaseRequest) => {
    // Update in localStorage if it's a local request
    if (localPurchaseRequests.some(req => req.id === updatedRequest.id)) {
      const existingRequests = localStorage.getItem('procurement_requests');
      const requests = existingRequests ? JSON.parse(existingRequests) : [];
      const updatedRequests = requests.map((req: ModulePurchaseRequest) => 
        req.id === updatedRequest.id ? updatedRequest : req
      );
      localStorage.setItem('procurement_requests', JSON.stringify(updatedRequests));
      setLocalPurchaseRequests(updatedRequests);
    }
    setSelectedRequest(updatedRequest);
  };

  const handleDeleteRequest = (requestId: string) => {
    // Remove from localStorage if it's a local request
    if (localPurchaseRequests.some(req => req.id === requestId)) {
      const existingRequests = localStorage.getItem('procurement_requests');
      const requests = existingRequests ? JSON.parse(existingRequests) : [];
      const filteredRequests = requests.filter((req: ModulePurchaseRequest) => req.id !== requestId);
      localStorage.setItem('procurement_requests', JSON.stringify(filteredRequests));
      setLocalPurchaseRequests(filteredRequests);
    }
    setShowRequestDetailModal(false);
  };

  const handleApproveRequestModal = async (requestId: string, comments?: string) => {
    try {
      // Update request status
      const updatedRequest = { 
        ...selectedRequest!, 
        status: 'approved' as const,
        approvedBy: 'Current User',
        approvalDate: new Date().toISOString().split('T')[0],
        approvalComments: comments
      };
      
      // Update in localStorage
      handleEditRequest(updatedRequest);
      
      // Also call the original handler for backend updates
      await handleApproveRequest(requestId);
    } catch (error) {
      console.error('Error approving request:', error);
    }
  };

  const handleRejectRequestModal = async (requestId: string, reason: string) => {
    try {
      // Update request status
      const updatedRequest = { 
        ...selectedRequest!, 
        status: 'rejected' as const,
        rejectionReason: reason
      };
      
      // Update in localStorage
      handleEditRequest(updatedRequest);
      
      // Also call the original handler for backend updates
      await handleRejectRequest(requestId);
    } catch (error) {
      console.error('Error rejecting request:', error);
    }
  };

  const handleViewOrder = (order: ModulePurchaseOrder) => {
    setSelectedOrder(order);
    setShowOrderDetailModal(true);
  };

  const handleEditOrder = (updatedOrder: ModulePurchaseOrder) => {
    // Update in localStorage if it's a local order
    if (localPurchaseOrders.some(ord => ord.id === updatedOrder.id)) {
      const existingOrders = localStorage.getItem('procurement_orders');
      const orders = existingOrders ? JSON.parse(existingOrders) : [];
      const updatedOrders = orders.map((ord: ModulePurchaseOrder) => 
        ord.id === updatedOrder.id ? updatedOrder : ord
      );
      localStorage.setItem('procurement_orders', JSON.stringify(updatedOrders));
      setLocalPurchaseOrders(updatedOrders);
    }
    setSelectedOrder(updatedOrder);
  };

  const handleDeleteOrder = (orderId: string) => {
    // Remove from localStorage if it's a local order
    if (localPurchaseOrders.some(ord => ord.id === orderId)) {
      const existingOrders = localStorage.getItem('procurement_orders');
      const orders = existingOrders ? JSON.parse(existingOrders) : [];
      const filteredOrders = orders.filter((ord: ModulePurchaseOrder) => ord.id !== orderId);
      localStorage.setItem('procurement_orders', JSON.stringify(filteredOrders));
      setLocalPurchaseOrders(filteredOrders);
    }
    setShowOrderDetailModal(false);
  };

  const handleDownloadOrder = (orderId: string) => {
    // Implementation for downloading order as PDF
    alert(`Downloading Purchase Order ${orderId} as PDF...`);
  };

  const handleViewSupplier = (supplier: any) => {
    setSelectedSupplier(supplier);
    setShowSupplierDetailModal(true);
  };

  const handleEditSupplier = (updatedSupplier: any) => {
    // Update supplier using the existing supplier service
    updateSupplier(updatedSupplier.id, () => updatedSupplier);
    loadSupplierData();
    setSelectedSupplier(updatedSupplier);
  };

  const handleDeleteSupplierModal = (supplierId: string) => {
    // Use existing delete supplier function
    handleDeleteSupplier(supplierId);
    setShowSupplierDetailModal(false);
  };

  const handleSupplierStatusChange = (supplierId: string, status: 'active' | 'inactive' | 'pending') => {
    // Use existing status update function
    handleUpdateSupplierStatus(supplierId, status);
    // Update the selected supplier
    if (selectedSupplier) {
      setSelectedSupplier({ ...selectedSupplier, status });
    }
  };

  const handleViewInvoice = (invoice: ModuleInvoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceDetailModal(true);
  };

  const handleEditInvoice = (updatedInvoice: ModuleInvoice) => {
    // Update in localStorage if it's a local invoice
    if (localInvoices.some(inv => inv.id === updatedInvoice.id)) {
      const existingInvoices = localStorage.getItem('procurement_invoices');
      const invoices = existingInvoices ? JSON.parse(existingInvoices) : [];
      const updatedInvoices = invoices.map((inv: ModuleInvoice) => 
        inv.id === updatedInvoice.id ? updatedInvoice : inv
      );
      localStorage.setItem('procurement_invoices', JSON.stringify(updatedInvoices));
      setLocalInvoices(updatedInvoices);
    }
    setSelectedInvoice(updatedInvoice);
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    // Remove from localStorage if it's a local invoice
    if (localInvoices.some(inv => inv.id === invoiceId)) {
      const existingInvoices = localStorage.getItem('procurement_invoices');
      const invoices = existingInvoices ? JSON.parse(existingInvoices) : [];
      const filteredInvoices = invoices.filter((inv: ModuleInvoice) => inv.id !== invoiceId);
      localStorage.setItem('procurement_invoices', JSON.stringify(filteredInvoices));
      setLocalInvoices(filteredInvoices);
    }
    setShowInvoiceDetailModal(false);
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    // Implementation for downloading invoice as PDF
    alert(`Downloading Invoice ${invoiceId} as PDF with professional formatting and itemized details...`);
  };

  // Payment modal handlers
  const handleViewPayment = (payment: ModulePayment) => {
    setSelectedPayment(payment);
    setShowPaymentDetailModal(true);
  };

  const handleEditPayment = (updatedPayment: ModulePayment) => {
    setLocalPayments(prev => prev.map(payment => 
      payment.id === updatedPayment.id ? updatedPayment : payment
    ));
    
    // Update localStorage
    const stored = localStorage.getItem('localPayments');
    if (stored) {
      const localPayments = JSON.parse(stored);
      const updated = localPayments.map((payment: ModulePayment) => 
        payment.id === updatedPayment.id ? updatedPayment : payment
      );
      localStorage.setItem('localPayments', JSON.stringify(updated));
    }
  };

  const handleDeletePayment = (paymentId: string) => {
    setLocalPayments(prev => prev.filter(payment => payment.id !== paymentId));
    
    // Update localStorage
    const stored = localStorage.getItem('localPayments');
    if (stored) {
      const localPayments = JSON.parse(stored);
      const filtered = localPayments.filter((payment: ModulePayment) => payment.id !== paymentId);
      localStorage.setItem('localPayments', JSON.stringify(filtered));
    }
  };

  const handleDownloadPayment = (paymentId: string) => {
    console.log('Downloading payment receipt:', paymentId);
    // Create a mock PDF download
    const link = document.createElement('a');
    link.href = 'data:application/pdf;base64,'; // Mock PDF data
    link.download = `payment-receipt-${paymentId}.pdf`;
    link.click();
    
    // Show success message
    setTimeout(() => {
      alert(`Payment receipt ${paymentId} has been downloaded successfully!`);
    }, 500);
  };

  // Stock Receipt modal handlers
  const handleViewStockReceipt = (receipt: ModuleStockReceipt) => {
    setSelectedStockReceipt(receipt);
    setShowStockReceiptDetailModal(true);
  };

  const handleEditStockReceipt = (updatedReceipt: ModuleStockReceipt) => {
    setLocalStockReceipts(prev => prev.map(receipt => 
      receipt.id === updatedReceipt.id ? updatedReceipt : receipt
    ));
    
    // Update localStorage
    const stored = localStorage.getItem('localStockReceipts');
    if (stored) {
      const localReceipts = JSON.parse(stored);
      const updated = localReceipts.map((receipt: ModuleStockReceipt) => 
        receipt.id === updatedReceipt.id ? updatedReceipt : receipt
      );
      localStorage.setItem('localStockReceipts', JSON.stringify(updated));
    }
  };

  const handleDeleteStockReceipt = (receiptId: string) => {
    setLocalStockReceipts(prev => prev.filter(receipt => receipt.id !== receiptId));
    
    // Update localStorage
    const stored = localStorage.getItem('localStockReceipts');
    if (stored) {
      const localReceipts = JSON.parse(stored);
      const filtered = localReceipts.filter((receipt: ModuleStockReceipt) => receipt.id !== receiptId);
      localStorage.setItem('localStockReceipts', JSON.stringify(filtered));
    }
  };

  const handleDownloadStockReceipt = (receiptId: string) => {
    console.log('Downloading stock receipt:', receiptId);
    // Create a mock PDF download
    const link = document.createElement('a');
    link.href = 'data:application/pdf;base64,'; // Mock PDF data
    link.download = `stock-receipt-${receiptId}.pdf`;
    link.click();
    
    // Show success message
    setTimeout(() => {
      alert(`Stock receipt ${receiptId} has been downloaded successfully!`);
    }, 500);
  };

  const tabs = [
    { id: 'dashboard', name: 'Procurement Dashboard', icon: DollarSign },
    { id: 'requests', name: 'Purchase Requests', icon: FileText },
    { id: 'orders', name: 'Purchase Orders', icon: Package },
    { id: 'suppliers', name: 'Supplier Management', icon: Users },
    { id: 'invoices', name: 'Invoice Management', icon: CreditCard },
    { id: 'payments', name: 'Payment Tracking', icon: DollarSign },
    { id: 'receipts', name: 'Stock Receipts', icon: Package },
    { id: 'approval-workflow', name:'Approval Workflow', icon: CheckCircle }
  ];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'created': return 'bg-blue-100 text-blue-800';
      case 'invoiced': return 'bg-indigo-100 text-indigo-800';
      case 'paid': return 'bg-purple-100 text-purple-800';
      case 'stocked': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Enhanced Procurement Management Hub</h1>
            <p className="text-indigo-100 mt-1">Complete procurement lifecycle with localStorage supplier management</p>
          </div>

        </div>
      </div>

      {/* Combined Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {analytics && (
          <>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-green-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Total Spending</p>
                  <p className="text-2xl font-bold text-gray-900">${analytics.totalSpent.toLocaleString()}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-orange-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Pending Requests</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.totalRequests}</p>
                </div>
              </div>
            </div>
          </>
        )}

        {supplierAnalytics && (
          <>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Active Suppliers</p>
                  <p className="text-2xl font-bold text-gray-900">{supplierAnalytics.activeSuppliers}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <Star className="h-8 w-8 text-yellow-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Avg Rating</p>
                  <p className="text-2xl font-bold text-gray-900">{supplierAnalytics.averageRating.toFixed(1)}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>



      {/* Quick Stats from localStorage */}
      {supplierAnalytics && (
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">localStorage Supplier Analytics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Category Breakdown</h4>
              <div className="space-y-2">
                {supplierAnalytics.categoryBreakdown.map((cat: any, index: number) => (
                  <div key={cat.category} className="flex justify-between text-sm">
                    <span className="text-gray-600">{cat.category}</span>
                    <span className="font-medium">{cat.count} ({cat.percentage.toFixed(1)}%)</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Performance Metrics</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Suppliers</span>
                  <span className="font-medium">{supplierAnalytics.totalSuppliers}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Active Suppliers</span>
                  <span className="font-medium">{supplierAnalytics.activeSuppliers}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Delivery Time</span>
                  <span className="font-medium">{supplierAnalytics.averageDeliveryTime.toFixed(1)} days</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Top Performers</h4>
              <div className="space-y-2">
                {supplierAnalytics.topPerformers.slice(0, 3).map((performer: any) => (
                  <div key={performer.supplierId} className="text-sm">
                    <div className="font-medium text-gray-900">{performer.supplierName}</div>
                    <div className="text-gray-600">Rating: {performer.rating.toFixed(1)} ⭐</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderPurchaseRequests = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Purchase Requests</h2>
        <button 
          onClick={() => setShowPurchaseRequestForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>New Request</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search requests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Purchase Request Form */}
      {showPurchaseRequestForm && (
        <PurchaseRequestForm 
          onRequestCreated={handlePurchaseRequestCreated}
          onCancel={() => setShowPurchaseRequestForm(false)}
        />
      )}

      {/* Requests Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requester</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {[...purchaseRequests, ...localPurchaseRequests]
              .filter(req => 
                (filterStatus === 'all' || req.status === filterStatus) &&
                (searchTerm === '' || req.requester.toLowerCase().includes(searchTerm.toLowerCase()) || req.id.toLowerCase().includes(searchTerm.toLowerCase()))
              )
              .map((request) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {request.id}
                    {localPurchaseRequests.some(req => req.id === request.id) && (
                      <span className="ml-2 inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        NEW
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{request.requester}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{request.department}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{request.items.length} items</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{request.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleViewRequest(request)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleViewRequest(request)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Edit request"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteRequest(request.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete request"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderPurchaseOrders = () => {
    // Combine original orders with local orders
    const allOrders = [...purchaseOrders, ...localPurchaseOrders];
    
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Purchase Orders</h2>
            <p className="text-sm text-gray-600">Manage purchase orders with full lifecycle tracking</p>
          </div>
          <div className="flex items-center space-x-3">

            <button 
              onClick={() => setShowPOForm(!showPOForm)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>{showPOForm ? 'Hide Form' : 'Create PO'}</span>
            </button>
          </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="bg-blue-100 p-2 rounded-full">
                <Package className="h-5 w-5 text-blue-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Total Orders</p>
                <p className="text-lg font-bold text-gray-900">{allOrders.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="bg-yellow-100 p-2 rounded-full">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Created</p>
                <p className="text-lg font-bold text-gray-900">{allOrders.filter(o => o.status === 'created').length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="bg-green-100 p-2 rounded-full">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Invoiced</p>
                <p className="text-lg font-bold text-gray-900">{allOrders.filter(o => o.status === 'invoiced').length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="bg-purple-100 p-2 rounded-full">
                <Package className="h-5 w-5 text-purple-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Stocked</p>
                <p className="text-lg font-bold text-gray-900">{allOrders.filter(o => o.status === 'stocked').length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Purchase Order Form */}
        {showPOForm && (
          <PurchaseOrderForm 
            onPOCreated={handlePOCreated}
            onCancel={() => setShowPOForm(false)}
          />
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search purchase orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="created">Created</option>
              <option value="invoiced">Invoiced</option>
              <option value="paid">Paid</option>
              <option value="stocked">Stocked</option>
            </select>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expected Delivery</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {allOrders
                .filter(order => 
                  (filterStatus === 'all' || order.status === filterStatus) &&
                  (searchTerm === '' || 
                    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    order.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (order.requestId && order.requestId.toLowerCase().includes(searchTerm.toLowerCase()))
                  )
                )
                .map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {order.id}
                      {localPurchaseOrders.some(po => po.id === order.id) && (
                        <span className="ml-2 inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          NEW
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.requestId ? (
                        <span className="text-indigo-600 font-medium">{order.requestId}</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.supplierName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.items.length} items</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.expectedDelivery}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleViewOrder(order)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleViewOrder(order)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit order"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDownloadOrder(order.id)}
                          className="text-green-600 hover:text-green-900"
                          title="Download PO"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteOrder(order.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete order"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* PO Lifecycle Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <div className="bg-blue-100 p-2 rounded-full mr-3">
              <ArrowRight className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-blue-900">Purchase Order Lifecycle</h4>
              <p className="text-sm text-blue-700 mt-1">
                Purchase orders automatically pull approved requests and link to suppliers. 
                The lifecycle progresses: <strong>Created → Invoiced → Paid → Stocked</strong>
              </p>
              <div className="mt-2 flex items-center space-x-4 text-xs text-blue-600">
                <span>✓ Request-to-PO linkage</span>
                <span>✓ Supplier integration</span>
                <span>✓ Full lifecycle tracking</span>
                <span>✓ localStorage persistence</span>
              </div>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {allOrders.length === 0 && (
          <div className="text-center py-8">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No purchase orders yet</h3>
            <p className="text-gray-600 mb-4">
              Create your first purchase order from an approved request
            </p>
            <button 
              onClick={() => setShowPOForm(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center space-x-2 mx-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Create Purchase Order</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderEnhancedSuppliers = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Supplier Management</h2>
          <p className="text-sm text-gray-600">Comprehensive supplier management with advanced features</p>
        </div>
        <button 
          onClick={() => setShowSupplierForm(!showSupplierForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>{showSupplierForm ? 'Hide Form' : 'Add Supplier'}</span>
        </button>
      </div>

      {/* Supplier Form */}
      {showSupplierForm && (
        <SupplierForm 
          onSupplierAdded={handleSupplierAdded}
          onCancel={() => setShowSupplierForm(false)}
        />
      )}

      {/* Filters and Search */}
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search suppliers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <select 
            value={supplierFilter.category || ''} 
            onChange={(e) => setSupplierFilter({...supplierFilter, category: e.target.value || undefined})}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            {SUPPLIER_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          
          <select 
            value={supplierFilter.status || ''} 
            onChange={(e) => setSupplierFilter({...supplierFilter, status: e.target.value || undefined})}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedSuppliers.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-blue-700">
              {selectedSuppliers.length} supplier(s) selected
            </span>
            <div className="flex space-x-2">
              <button 
                onClick={() => handleBulkStatusUpdate('active')}
                className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
              >
                Mark Active
              </button>
              <button 
                onClick={() => handleBulkStatusUpdate('inactive')}
                className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700"
              >
                Mark Inactive
              </button>
              <button 
                onClick={() => setSelectedSuppliers([])}
                className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
              >
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {getFilteredAndSortedSuppliers().map((supplier) => (
          <div key={supplier.id} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={selectedSuppliers.includes(supplier.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedSuppliers([...selectedSuppliers, supplier.id]);
                    } else {
                      setSelectedSuppliers(selectedSuppliers.filter(id => id !== supplier.id));
                    }
                  }}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <h3 className="text-lg font-semibold text-gray-900">{supplier.name}</h3>
              </div>
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                <span className="text-sm text-gray-600">{supplier.rating?.toFixed(1) || 'N/A'}</span>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Email:</span> {supplier.email || 'Not provided'}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Phone:</span> {supplier.phone || 'Not provided'}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Category:</span> {supplier.category || 'Not specified'}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Orders:</span> {supplier.totalOrders || 0}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Total Spent:</span> ${(supplier.totalSpent || 0).toLocaleString()}
              </p>
            </div>

            <div className="flex justify-between items-center">
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(supplier.status || 'pending')}`}>
                {supplier.status || 'pending'}
              </span>
              <div className="flex space-x-2">
                <button 
                  onClick={() => handleViewSupplier(supplier)}
                  className="text-indigo-600 hover:text-indigo-900"
                  title="View details"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleViewSupplier(supplier)}
                  className="text-blue-600 hover:text-blue-900"
                  title="Edit supplier"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleDeleteSupplier(supplier.id)}
                  className="text-red-600 hover:text-red-900"
                  title="Delete supplier"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {getFilteredAndSortedSuppliers().length === 0 && (
        <div className="text-center py-8">
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No suppliers found</h3>
          <p className="text-gray-600">
            {searchTerm || supplierFilter.category || supplierFilter.status
              ? 'Try adjusting your search or filters'
              : 'Get started by adding your first supplier'
            }
          </p>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading enhanced procurement data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Procurement Management</h1>
          <p className="text-sm text-gray-600">Complete procurement lifecycle with integrated notifications</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'requests' && renderPurchaseRequests()}
      {activeTab === 'orders' && renderPurchaseOrders()}
      {activeTab === 'suppliers' && renderEnhancedSuppliers()}
      {activeTab === 'invoices' && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Invoice Management</h2>
              <p className="text-sm text-gray-600">Create and manage invoices from purchase orders</p>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => setShowInvoiceForm(!showInvoiceForm)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>{showInvoiceForm ? 'Hide Form' : 'Create Invoice'}</span>
              </button>
            </div>
          </div>

          {/* Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-green-100 p-2 rounded-full">
                  <Receipt className="h-5 w-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Total Invoices</p>
                  <p className="text-lg font-bold text-gray-900">{[...invoices, ...localInvoices].length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-yellow-100 p-2 rounded-full">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Pending</p>
                  <p className="text-lg font-bold text-gray-900">{[...invoices, ...localInvoices].filter(i => i.status === 'pending').length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-green-100 p-2 rounded-full">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Total Amount</p>
                  <p className="text-lg font-bold text-gray-900">${[...invoices, ...localInvoices].reduce((sum, inv) => sum + inv.total, 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Form */}
          {showInvoiceForm && (
            <InvoiceForm 
              onInvoiceCreated={handleInvoiceCreated}
              onCancel={() => setShowInvoiceForm(false)}
            />
          )}

          {/* Invoices Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PO ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {[...invoices, ...localInvoices].map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {invoice.invoiceNumber || invoice.id}
                      {localInvoices.some(inv => inv.id === invoice.id) && (
                        <span className="ml-2 inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          NEW
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="text-indigo-600 font-medium">{invoice.poId}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${invoice.total.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{invoice.issueDate || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{invoice.dueDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(invoice.status || 'pending')}`}>
                        {invoice.status || 'pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleViewInvoice(invoice)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleViewInvoice(invoice)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit invoice"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDownloadInvoice(invoice.id)}
                          className="text-green-600 hover:text-green-900"
                          title="Download invoice"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteInvoice(invoice.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete invoice"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Payment Tracking</h2>
              <p className="text-sm text-gray-600">Record and track payments for invoices</p>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => setShowPaymentForm(!showPaymentForm)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>{showPaymentForm ? 'Hide Form' : 'Record Payment'}</span>
              </button>
            </div>
          </div>

          {/* Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-blue-100 p-2 rounded-full">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Total Payments</p>
                  <p className="text-lg font-bold text-gray-900">{[...payments, ...localPayments].length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-green-100 p-2 rounded-full">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Completed</p>
                  <p className="text-lg font-bold text-gray-900">{[...payments, ...localPayments].filter(p => p.status === 'completed').length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-green-100 p-2 rounded-full">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Total Amount</p>
                  <p className="text-lg font-bold text-gray-900">${[...payments, ...localPayments].reduce((sum, pay) => sum + pay.amount, 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          {showPaymentForm && (
            <PaymentForm 
              onPaymentCreated={handlePaymentCreated}
              onCancel={() => setShowPaymentForm(false)}
            />
          )}

          {/* Payments Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PO ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {[...payments, ...localPayments].map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {payment.paymentNumber || payment.id}
                      {localPayments.some(pay => pay.id === payment.id) && (
                        <span className="ml-2 inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          NEW
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="text-indigo-600 font-medium">{payment.poId}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${payment.amount.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">{payment.method}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{payment.paidDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{payment.reference || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(payment.status || 'completed')}`}>
                        {payment.status || 'completed'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleViewPayment(payment)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleViewPayment(payment)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit payment"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDownloadPayment(payment.id)}
                          className="text-green-600 hover:text-green-900"
                          title="Download payment"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeletePayment(payment.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete payment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {activeTab === 'receipts' && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Stock Receipt Management</h2>
              <p className="text-sm text-gray-600">Receive goods and update inventory with batch tracking</p>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => setShowStockReceiptForm(!showStockReceiptForm)}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>{showStockReceiptForm ? 'Hide Form' : 'Receive Stock'}</span>
              </button>
            </div>
          </div>

          {/* Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-purple-100 p-2 rounded-full">
                  <Package className="h-5 w-5 text-purple-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Total Receipts</p>
                  <p className="text-lg font-bold text-gray-900">{[...stockReceipts, ...localStockReceipts].length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-green-100 p-2 rounded-full">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Completed</p>
                  <p className="text-lg font-bold text-gray-900">{[...stockReceipts, ...localStockReceipts].filter(r => r.status === 'completed').length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-blue-100 p-2 rounded-full">
                  <Archive className="h-5 w-5 text-blue-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Items Received</p>
                  <p className="text-lg font-bold text-gray-900">{[...stockReceipts, ...localStockReceipts].reduce((sum, receipt) => sum + receipt.items.length, 0)}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="bg-orange-100 p-2 rounded-full">
                  <Truck className="h-5 w-5 text-orange-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Stocked POs</p>
                  <p className="text-lg font-bold text-gray-900">{[...purchaseOrders, ...localPurchaseOrders].filter(po => po.status === 'stocked').length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stock Receipt Form */}
          {showStockReceiptForm && (
            <StockReceiptForm 
              onReceiptCreated={handleStockReceiptCreated}
              onCancel={() => setShowStockReceiptForm(false)}
            />
          )}

          {/* Stock Receipts Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Receipt ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PO ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Received Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Receiver</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {[...stockReceipts, ...localStockReceipts].map((receipt) => (
                  <tr key={receipt.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {receipt.receiptNumber || receipt.id}
                      {localStockReceipts.some(r => r.id === receipt.id) && (
                        <span className="ml-2 inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          NEW
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="text-indigo-600 font-medium">{receipt.poId}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{receipt.supplier || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {receipt.items.length} items
                      <div className="text-xs text-gray-500">
                        Total received: {receipt.items.reduce((sum, item) => sum + (item.quantityReceived || item.quantity || 0), 0)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{receipt.dateReceived}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{receipt.receiver || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(receipt.status || 'completed')}`}>
                        {receipt.status || 'completed'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleViewStockReceipt(receipt)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleViewStockReceipt(receipt)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit receipt"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDownloadStockReceipt(receipt.id)}
                          className="text-green-600 hover:text-green-900"
                          title="Download receipt"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteStockReceipt(receipt.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete receipt"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Procurement Cycle Completion */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-start">
              <div className="bg-purple-100 p-2 rounded-full mr-3">
                <Archive className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-purple-800">Procurement Cycle Complete</h4>
                <p className="text-sm text-purple-700 mt-1">
                  Stock receipts finalize the procurement cycle: <strong>Request → PO → Invoice → Payment → Stock Receipt</strong>. 
                  Items are automatically added to inventory with batch tracking and the purchase order is marked as "Stocked".
                </p>
                <div className="mt-2 flex items-center space-x-4 text-xs text-purple-600">
                  <span>✓ Batch tracking</span>
                  <span>✓ Inventory integration</span>
                  <span>✓ Quality control</span>
                  <span>✓ Expiry monitoring</span>
                </div>
              </div>
            </div>
          </div>

          {/* Empty State */}
          {[...stockReceipts, ...localStockReceipts].length === 0 && (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No stock receipts yet</h3>
              <p className="text-gray-600 mb-4">
                Start receiving goods from paid purchase orders
              </p>
              <button 
                onClick={() => setShowStockReceiptForm(true)}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center space-x-2 mx-auto"
              >
                <Plus className="h-4 w-4" />
                <span>Receive Stock</span>
              </button>
            </div>
          )}
        </div>
      )}
      {activeTab === 'approval-workflow' && (
        <ApprovalWorkflowManager 
          purchaseOrders={purchaseOrders}
          onUpdatePurchaseOrder={async (orderId, updates) => {
            // Handle purchase order updates
            console.log('Updating purchase order:', orderId, updates);
            await loadAllData();
          }}
        />
      )}

      {/* Modal Components */}
      {selectedRequest && (
        <PurchaseRequestDetailModal 
          request={selectedRequest}
          isOpen={showRequestDetailModal}
          onClose={() => setShowRequestDetailModal(false)}
          onEdit={handleEditRequest}
          onDelete={handleDeleteRequest}
          onApprove={handleApproveRequestModal}
          onReject={handleRejectRequestModal}
        />
      )}

      {selectedOrder && (
        <PurchaseOrderDetailModal 
          order={selectedOrder}
          isOpen={showOrderDetailModal}
          onClose={() => setShowOrderDetailModal(false)}
          onEdit={handleEditOrder}
          onDelete={handleDeleteOrder}
          onDownload={handleDownloadOrder}
        />
      )}

      {selectedSupplier && (
        <SupplierDetailModal 
          supplier={selectedSupplier}
          isOpen={showSupplierDetailModal}
          onClose={() => setShowSupplierDetailModal(false)}
          onEdit={handleEditSupplier}
          onDelete={handleDeleteSupplierModal}
          onStatusChange={handleSupplierStatusChange}
        />
      )}

      {selectedInvoice && (
        <InvoiceDetailModal 
          invoice={selectedInvoice}
          isOpen={showInvoiceDetailModal}
          onClose={() => setShowInvoiceDetailModal(false)}
          onEdit={handleEditInvoice}
          onDelete={handleDeleteInvoice}
          onDownload={handleDownloadInvoice}
        />
      )}

      {selectedPayment && (
        <PaymentDetailModal 
          payment={selectedPayment}
          isOpen={showPaymentDetailModal}
          onClose={() => setShowPaymentDetailModal(false)}
          onEdit={handleEditPayment}
          onDelete={handleDeletePayment}
          onDownload={handleDownloadPayment}
        />
      )}

      {selectedStockReceipt && (
        <StockReceiptDetailModal 
          receipt={selectedStockReceipt}
          isOpen={showStockReceiptDetailModal}
          onClose={() => setShowStockReceiptDetailModal(false)}
          onEdit={handleEditStockReceipt}
          onDelete={handleDeleteStockReceipt}
          onDownload={handleDownloadStockReceipt}
        />
      )}
    </div>
  );
}; 
