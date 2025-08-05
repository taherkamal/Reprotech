import React, { useState, useEffect } from 'react';
import { 
  Users, 
  CreditCard, 
  Package, 
  FileText, 
  Plus, 
  Edit, 
  Eye, 
  Download, 
  Trash2, 
  Search, 
  Filter, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  DollarSign, 
  Settings, 
  Save, 
  ArrowRight, 
  ArrowLeft,
  FileCheck,
  Receipt,
  X,
  Printer
} from 'lucide-react';
import CustomerSelection from './CustomerSelection';
import ServiceSelection from './ServiceSelection';
import PaymentConfiguration from './PaymentConfiguration';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: string;
  status: string;
}

interface Service {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  duration: number;
}

interface PaymentInfo {
  prepaymentPercentage: number;
  postpaymentPercentage: number;
  installments: number;
  paymentMethod: string;
  creditLimit: number;
}

interface Condition {
  id: string;
  type: 'discount' | 'penalty' | 'written' | 'benefit';
  title: string;
  description: string;
  value?: number;
  unit?: string;
}

interface Contract {
  id: string;
  contractNumber: string;
  customerId: string;
  customerName: string;
  services: Array<{
    serviceId: string;
    serviceName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
  paymentInfo: PaymentInfo;
  conditions: Condition[];
  totalAmount: number;
  prepaymentAmount: number;
  installmentAmount: number;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  createdAt: string;
  startDate: string;
  endDate: string;
}

type ContractStep = 'customer' | 'payment' | 'services' | 'conditions' | 'finalize';

interface ContractManagementProps {
  customerId?: string;
}

export const ContractManagement: React.FC<ContractManagementProps> = ({ customerId }) => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Contract creation workflow
  const [showCreateContract, setShowCreateContract] = useState(false);
  const [currentStep, setCurrentStep] = useState<ContractStep>('customer');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({
    prepaymentPercentage: 30,
    postpaymentPercentage: 70,
    installments: 3,
    paymentMethod: 'BANK_TRANSFER',
    creditLimit: 50000
  });
  const [selectedServices, setSelectedServices] = useState<Array<{
    serviceId: string;
    serviceName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>>([]);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [contractTotal, setContractTotal] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    calculateContractTotal();
  }, [selectedServices, conditions]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Mock data for customers
      const mockCustomers: Customer[] = [
        {
          id: 'CUST-001',
          name: 'Al Watania Livestock',
          email: 'admin@watania.com',
          phone: '+966123456789',
          type: 'CORPORATE',
          status: 'ACTIVE'
        },
        {
          id: 'CUST-002',
          name: 'Emirates Genetics Center',
          email: 'info@emiratesgen.ae',
          phone: '+971234567890',
          type: 'CORPORATE',
          status: 'ACTIVE'
        },
        {
          id: 'CUST-003',
          name: 'Saudi Breeding Solutions',
          email: 'contact@saudibreeding.com',
          phone: '+966987654321',
          type: 'CORPORATE',
          status: 'ACTIVE'
        }
      ];

      // Mock data for services (integrated with service management)
      const mockServices: Service[] = [
        {
          id: 'SRV-001',
          name: 'Embryo Transfer - Premium',
          price: 850,
          category: 'REPRODUCTIVE',
          description: 'Premium embryo transfer service with advanced monitoring',
          duration: 120
        },
        {
          id: 'SRV-002',
          name: 'IVF Treatment - Standard',
          price: 1200,
          category: 'REPRODUCTIVE',
          description: 'Standard IVF treatment protocol',
          duration: 180
        },
        {
          id: 'SRV-003',
          name: 'Genetic Testing - SNP Panel',
          price: 425,
          category: 'GENETIC',
          description: 'Comprehensive SNP analysis',
          duration: 60
        },
        {
          id: 'SRV-004',
          name: 'Semen Analysis - Complete',
          price: 175,
          category: 'LABORATORY',
          description: 'Complete semen analysis with motility assessment',
          duration: 45
        },
        {
          id: 'SRV-005',
          name: 'Veterinary Consultation',
          price: 200,
          category: 'VETERINARY',
          description: 'Professional veterinary consultation',
          duration: 60
        }
      ];

      // Mock existing contracts
      const mockContracts: Contract[] = [
        {
          id: 'CONT-001',
          contractNumber: 'CONT-2024-001',
          customerId: 'CUST-001',
          customerName: 'Al Watania Livestock',
          services: [
            {
              serviceId: 'SRV-001',
              serviceName: 'Embryo Transfer - Premium',
              quantity: 10,
              unitPrice: 850,
              totalPrice: 8500
            },
            {
              serviceId: 'SRV-003',
              serviceName: 'Genetic Testing - SNP Panel',
              quantity: 5,
              unitPrice: 425,
              totalPrice: 2125
            }
          ],
          paymentInfo: {
            prepaymentPercentage: 40,
            postpaymentPercentage: 60,
            installments: 2,
            paymentMethod: 'BANK_TRANSFER',
            creditLimit: 50000
          },
          conditions: [
            {
              id: 'COND-001',
              type: 'discount',
              title: 'Bulk Service Discount',
              description: '10% discount for orders over 10 services',
              value: 10,
              unit: '%'
            }
          ],
          totalAmount: 9562.50,
          prepaymentAmount: 3825,
          installmentAmount: 5737.50,
          status: 'active',
          createdAt: '2024-01-15',
          startDate: '2024-01-20',
          endDate: '2024-06-20'
        }
      ];

      setCustomers(mockCustomers);
      setServices(mockServices);
      setContracts(mockContracts);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateContractTotal = () => {
    const servicesTotal = selectedServices.reduce((sum, service) => sum + service.totalPrice, 0);
    const discountTotal = conditions
      .filter(c => c.type === 'discount')
      .reduce((sum, condition) => {
        if (condition.unit === '%') {
          return sum + (servicesTotal * (condition.value || 0) / 100);
        }
        return sum + (condition.value || 0);
      }, 0);
    
    const penaltyTotal = conditions
      .filter(c => c.type === 'penalty')
      .reduce((sum, condition) => {
        if (condition.unit === '%') {
          return sum + (servicesTotal * (condition.value || 0) / 100);
        }
        return sum + (condition.value || 0);
      }, 0);

    const total = servicesTotal - discountTotal + penaltyTotal;
    setContractTotal(total);
  };

  const handleCustomerSelect = (customer: Customer) => {
    setSelectedCustomer(customer);
  };

  const handleServiceAdd = (service: Service) => {
    const existing = selectedServices.find(s => s.serviceId === service.id);
    if (existing) {
      setSelectedServices(prev => 
        prev.map(s => 
          s.serviceId === service.id 
            ? { ...s, quantity: s.quantity + 1, totalPrice: (s.quantity + 1) * s.unitPrice }
            : s
        )
      );
    } else {
      setSelectedServices(prev => [...prev, {
        serviceId: service.id,
        serviceName: service.name,
        quantity: 1,
        unitPrice: service.price,
        totalPrice: service.price
      }]);
    }
  };

  const handleServiceQuantityChange = (serviceId: string, quantity: number) => {
    setSelectedServices(prev => 
      prev.map(s => 
        s.serviceId === serviceId 
          ? { ...s, quantity, totalPrice: quantity * s.unitPrice }
          : s
      )
    );
  };

  const handleServiceRemove = (serviceId: string) => {
    setSelectedServices(prev => prev.filter(s => s.serviceId !== serviceId));
  };

  const handleConditionAdd = (condition: Omit<Condition, 'id'>) => {
    const newCondition: Condition = {
      ...condition,
      id: `COND-${Date.now()}`
    };
    setConditions(prev => [...prev, newCondition]);
  };

  const handleConditionRemove = (conditionId: string) => {
    setConditions(prev => prev.filter(c => c.id !== conditionId));
  };

  const handleNextStep = () => {
    const steps: ContractStep[] = ['customer', 'payment', 'services', 'conditions', 'finalize'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    }
  };

  const handlePreviousStep = () => {
    const steps: ContractStep[] = ['customer', 'payment', 'services', 'conditions', 'finalize'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const handleCreateContract = async () => {
    if (!selectedCustomer || selectedServices.length === 0) {
      alert('Please select a customer and at least one service');
      return;
    }

    const newContract: Contract = {
      id: `CONT-${Date.now()}`,
      contractNumber: `CONT-2024-${String(contracts.length + 1).padStart(3, '0')}`,
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      services: selectedServices,
      paymentInfo,
      conditions,
      totalAmount: contractTotal,
      prepaymentAmount: contractTotal * (paymentInfo.prepaymentPercentage / 100),
      installmentAmount: contractTotal * (paymentInfo.postpaymentPercentage / 100),
      status: 'draft',
      createdAt: new Date().toISOString(),
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString() // 6 months
    };

    setContracts(prev => [...prev, newContract]);
    
    // Reset form
    setSelectedCustomer(null);
    setSelectedServices([]);
    setConditions([]);
    setCurrentStep('customer');
    setShowCreateContract(false);
    
    alert('Contract created successfully!');
  };

  const handlePrintContract = (contract: Contract) => {
    const printWindow = window.open('', '_blank');
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Contract ${contract.contractNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .contract-info { margin-bottom: 20px; }
          .section { margin-bottom: 20px; }
          .section h3 { border-bottom: 2px solid #333; padding-bottom: 5px; }
          .services-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          .services-table th, .services-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          .services-table th { background-color: #f2f2f2; }
          .summary { background-color: #f8f9fa; padding: 15px; border-radius: 5px; }
          .conditions { background-color: #fff3cd; padding: 15px; border-radius: 5px; }
          .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Service Contract</h1>
          <h2>${contract.contractNumber}</h2>
        </div>
        
        <div class="contract-info">
          <p><strong>Customer:</strong> ${contract.customerName}</p>
          <p><strong>Contract Date:</strong> ${new Date(contract.createdAt).toLocaleDateString()}</p>
          <p><strong>Start Date:</strong> ${new Date(contract.startDate).toLocaleDateString()}</p>
          <p><strong>End Date:</strong> ${new Date(contract.endDate).toLocaleDateString()}</p>
          <p><strong>Status:</strong> ${contract.status.toUpperCase()}</p>
        </div>
        
        <div class="section">
          <h3>Services</h3>
          <table class="services-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total Price</th>
              </tr>
            </thead>
            <tbody>
              ${contract.services.map(service => `
                <tr>
                  <td>${service.serviceName}</td>
                  <td>${service.quantity}</td>
                  <td>${formatCurrency(service.unitPrice)}</td>
                  <td>${formatCurrency(service.totalPrice)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div class="section">
          <h3>Payment Information</h3>
          <p><strong>Prepayment:</strong> ${contract.paymentInfo.prepaymentPercentage}% (${formatCurrency(contract.prepaymentAmount)})</p>
          <p><strong>Postpayment:</strong> ${contract.paymentInfo.postpaymentPercentage}% (${formatCurrency(contract.installmentAmount)})</p>
          <p><strong>Number of Installments:</strong> ${contract.paymentInfo.installments}</p>
          <p><strong>Payment Method:</strong> ${contract.paymentInfo.paymentMethod}</p>
          <p><strong>Per Installment:</strong> ${formatCurrency(contract.installmentAmount / contract.paymentInfo.installments)}</p>
        </div>
        
        ${contract.conditions.length > 0 ? `
          <div class="section">
            <h3>Terms and Conditions</h3>
            <div class="conditions">
              ${contract.conditions.map(condition => `
                <div style="margin-bottom: 10px;">
                  <strong>${condition.title} (${condition.type.toUpperCase()}):</strong>
                  <p>${condition.description}</p>
                  ${condition.value ? `<p><em>Value: ${condition.value}${condition.unit}</em></p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        
        <div class="summary">
          <h3>Contract Summary</h3>
          <p><strong>Total Contract Value:</strong> ${formatCurrency(contract.totalAmount)}</p>
          <p><strong>Prepayment Amount:</strong> ${formatCurrency(contract.prepaymentAmount)}</p>
          <p><strong>Remaining Amount:</strong> ${formatCurrency(contract.installmentAmount)}</p>
          <p><strong>Installment Amount:</strong> ${formatCurrency(contract.installmentAmount / contract.paymentInfo.installments)}</p>
        </div>
        
        <div class="footer">
          <p>This contract is generated by the Reprotech Finance Management System</p>
          <p>Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
        </div>
      </body>
      </html>
    `;
    
    printWindow?.document.write(printContent);
    printWindow?.document.close();
    printWindow?.focus();
    printWindow?.print();
  };

  const handleViewContract = (contract: Contract) => {
    const contractDetails = `
      Contract Details:
      
      Contract Number: ${contract.contractNumber}
      Customer: ${contract.customerName}
      Status: ${contract.status.toUpperCase()}
      
      Services (${contract.services.length}):
      ${contract.services.map(s => `• ${s.serviceName} x${s.quantity} - ${formatCurrency(s.totalPrice)}`).join('\n')}
      
      Payment Information:
      • Prepayment: ${contract.paymentInfo.prepaymentPercentage}% (${formatCurrency(contract.prepaymentAmount)})
      • Postpayment: ${contract.paymentInfo.postpaymentPercentage}% (${formatCurrency(contract.installmentAmount)})
      • Installments: ${contract.paymentInfo.installments}
      • Per Installment: ${formatCurrency(contract.installmentAmount / contract.paymentInfo.installments)}
      
      Total Contract Value: ${formatCurrency(contract.totalAmount)}
      
      ${contract.conditions.length > 0 ? `
      Conditions:
      ${contract.conditions.map(c => `• ${c.title}: ${c.description}`).join('\n')}
      ` : ''}
    `;
    
    alert(contractDetails);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = searchTerm === '' || 
      contract.contractNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === '' || contract.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const renderStepContent = () => {
    switch (currentStep) {
      case 'customer':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Select Customer</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customers.map(customer => (
                <div
                  key={customer.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedCustomer?.id === customer.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleCustomerSelect(customer)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{customer.name}</h4>
                      <p className="text-sm text-gray-600">{customer.email}</p>
                      <p className="text-sm text-gray-600">{customer.phone}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        customer.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {customer.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'payment':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Payment Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prepayment Percentage
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={paymentInfo.prepaymentPercentage}
                  onChange={(e) => setPaymentInfo(prev => ({
                    ...prev,
                    prepaymentPercentage: parseInt(e.target.value) || 0
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Postpayment Percentage
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={paymentInfo.postpaymentPercentage}
                  onChange={(e) => setPaymentInfo(prev => ({
                    ...prev,
                    postpaymentPercentage: parseInt(e.target.value) || 0
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Installments
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={paymentInfo.installments}
                  onChange={(e) => setPaymentInfo(prev => ({
                    ...prev,
                    installments: parseInt(e.target.value) || 1
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <select
                  value={paymentInfo.paymentMethod}
                  onChange={(e) => setPaymentInfo(prev => ({
                    ...prev,
                    paymentMethod: e.target.value
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="CHECK">Check</option>
                  <option value="CASH">Cash</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Credit Limit
                </label>
                <input
                  type="number"
                  min="0"
                  value={paymentInfo.creditLimit}
                  onChange={(e) => setPaymentInfo(prev => ({
                    ...prev,
                    creditLimit: parseInt(e.target.value) || 0
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Payment Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-blue-700">Prepayment:</span>
                  <span className="font-medium ml-2">{paymentInfo.prepaymentPercentage}%</span>
                </div>
                <div>
                  <span className="text-blue-700">Postpayment:</span>
                  <span className="font-medium ml-2">{paymentInfo.postpaymentPercentage}%</span>
                </div>
                <div>
                  <span className="text-blue-700">Installments:</span>
                  <span className="font-medium ml-2">{paymentInfo.installments}</span>
                </div>
                <div>
                  <span className="text-blue-700">Method:</span>
                  <span className="font-medium ml-2">{paymentInfo.paymentMethod}</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'services':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Select Services</h3>
            
            {/* Available Services */}
            <div>
              <h4 className="font-medium mb-3">Available Services</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {services.map(service => (
                  <div key={service.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium">{service.name}</h5>
                      <span className="text-lg font-semibold">{formatCurrency(service.price)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{service.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">{service.category}</span>
                      <button
                        onClick={() => handleServiceAdd(service)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Services */}
            {selectedServices.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Selected Services</h4>
                <div className="space-y-3">
                  {selectedServices.map(service => (
                    <div key={service.serviceId} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium">{service.serviceName}</h5>
                          <p className="text-sm text-gray-600">Unit Price: {formatCurrency(service.unitPrice)}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <input
                            type="number"
                            min="1"
                            value={service.quantity}
                            onChange={(e) => handleServiceQuantityChange(service.serviceId, parseInt(e.target.value) || 1)}
                            className="w-20 px-2 py-1 border rounded text-center"
                          />
                          <span className="font-semibold">{formatCurrency(service.totalPrice)}</span>
                          <button
                            onClick={() => handleServiceRemove(service.serviceId)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'conditions':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Contract Conditions</h3>
            
            {/* Add Condition Form */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-3">Add New Condition</h4>
              <ConditionForm onAddCondition={handleConditionAdd} />
            </div>

            {/* Existing Conditions */}
            {conditions.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Current Conditions</h4>
                <div className="space-y-3">
                  {conditions.map(condition => (
                    <div key={condition.id} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              condition.type === 'discount' ? 'bg-green-100 text-green-800' :
                              condition.type === 'penalty' ? 'bg-red-100 text-red-800' :
                              condition.type === 'benefit' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {condition.type.toUpperCase()}
                            </span>
                            <h5 className="font-medium">{condition.title}</h5>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{condition.description}</p>
                          {condition.value && (
                            <p className="text-sm font-medium mt-1">
                              Value: {condition.value}{condition.unit}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleConditionRemove(condition.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'finalize':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Contract Summary</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Customer Information</h4>
                <div className="space-y-2">
                  <p><span className="font-medium">Name:</span> {selectedCustomer?.name}</p>
                  <p><span className="font-medium">Email:</span> {selectedCustomer?.email}</p>
                  <p><span className="font-medium">Phone:</span> {selectedCustomer?.phone}</p>
                </div>
              </div>

              {/* Payment Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Payment Configuration</h4>
                <div className="space-y-2">
                  <p><span className="font-medium">Prepayment:</span> {paymentInfo.prepaymentPercentage}%</p>
                  <p><span className="font-medium">Postpayment:</span> {paymentInfo.postpaymentPercentage}%</p>
                  <p><span className="font-medium">Installments:</span> {paymentInfo.installments}</p>
                  <p><span className="font-medium">Method:</span> {paymentInfo.paymentMethod}</p>
                </div>
              </div>
            </div>

            {/* Services Summary */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium mb-3">Services Summary</h4>
              <div className="space-y-2">
                {selectedServices.map(service => (
                  <div key={service.serviceId} className="flex justify-between">
                    <span>{service.serviceName} (x{service.quantity})</span>
                    <span className="font-medium">{formatCurrency(service.totalPrice)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium mb-3">Financial Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Contract Value:</span>
                  <span className="font-semibold">{formatCurrency(contractTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Prepayment Amount:</span>
                  <span className="font-semibold">{formatCurrency(contractTotal * (paymentInfo.prepaymentPercentage / 100))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Installment Amount:</span>
                  <span className="font-semibold">{formatCurrency(contractTotal * (paymentInfo.postpaymentPercentage / 100))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Per Installment:</span>
                  <span className="font-semibold">{formatCurrency((contractTotal * (paymentInfo.postpaymentPercentage / 100)) / paymentInfo.installments)}</span>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">📋 Contract Management</h2>
          <p className="text-gray-600 mt-1">
            Complete contract lifecycle management with service integration
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateContract(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Contract</span>
          </button>
        </div>
      </div>

      {/* Contract Creation Modal */}
      {showCreateContract && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Create New Contract</h3>
              <button
                onClick={() => setShowCreateContract(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Step Progress */}
            <div className="mb-6">
              <div className="flex items-center justify-between">
                {(['customer', 'payment', 'services', 'conditions', 'finalize'] as ContractStep[]).map((step, index) => (
                  <div key={step} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      currentStep === step ? 'bg-blue-600 text-white' : 
                      (['customer', 'payment', 'services', 'conditions', 'finalize'] as ContractStep[]).indexOf(currentStep) > index
                        ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    <span className={`ml-2 text-sm ${
                      currentStep === step ? 'font-medium text-blue-600' : 'text-gray-500'
                    }`}>
                      {step.charAt(0).toUpperCase() + step.slice(1)}
                    </span>
                    {index < 4 && (
                      <div className={`w-12 h-0.5 mx-4 ${
                        (['customer', 'payment', 'services', 'conditions', 'finalize'] as ContractStep[]).indexOf(currentStep) > index
                          ? 'bg-green-500' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Step Content */}
            {renderStepContent()}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-6">
              <button
                onClick={handlePreviousStep}
                disabled={currentStep === 'customer'}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  currentStep === 'customer'
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              <div className="flex space-x-3">
                {currentStep === 'finalize' ? (
                  <button
                    onClick={handleCreateContract}
                    className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    <Save className="h-4 w-4" />
                    <span>Create Contract</span>
                  </button>
                ) : (
                  <button
                    onClick={handleNextStep}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow border p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search contracts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Contracts List */}
      <div className="bg-white rounded-lg shadow border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contract
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Services
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredContracts.map((contract) => (
                <tr key={contract.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-medium text-gray-900">{contract.contractNumber}</div>
                      <div className="text-sm text-gray-500">
                        Created: {new Date(contract.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{contract.customerName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{contract.services.length} services</div>
                    <div className="text-sm text-gray-500">
                      {contract.services.slice(0, 2).map(s => s.serviceName).join(', ')}
                      {contract.services.length > 2 && '...'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{formatCurrency(contract.totalAmount)}</div>
                    <div className="text-sm text-gray-500">
                      Prepaid: {formatCurrency(contract.prepaymentAmount)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(contract.status)}`}>
                      {contract.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleViewContract(contract)}
                        className="text-blue-600 hover:text-blue-900"
                        title="View Contract"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handlePrintContract(contract)}
                        className="text-green-600 hover:text-green-900"
                        title="Print Contract"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handlePrintContract(contract)}
                        className="text-purple-600 hover:text-purple-900"
                        title="Download Contract"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        className="text-gray-600 hover:text-gray-900"
                        title="Edit Contract"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Helper component for adding conditions
const ConditionForm: React.FC<{ onAddCondition: (condition: Omit<Condition, 'id'>) => void }> = ({ onAddCondition }) => {
  const [conditionType, setConditionType] = useState<'discount' | 'penalty' | 'written' | 'benefit'>('discount');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [value, setValue] = useState<number | undefined>();
  const [unit, setUnit] = useState('%');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && description.trim()) {
      onAddCondition({
        type: conditionType,
        title: title.trim(),
        description: description.trim(),
        value,
        unit
      });
      setTitle('');
      setDescription('');
      setValue(undefined);
      setUnit('%');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Condition Type
          </label>
          <select
            value={conditionType}
            onChange={(e) => setConditionType(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="discount">Discount</option>
            <option value="penalty">Penalty</option>
            <option value="written">Written Condition</option>
            <option value="benefit">Benefit</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter condition title"
            required
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter condition description"
          required
        />
      </div>
      {(conditionType === 'discount' || conditionType === 'penalty') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Value
            </label>
            <input
              type="number"
              value={value || ''}
              onChange={(e) => setValue(e.target.value ? parseFloat(e.target.value) : undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter value"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unit
            </label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="%">Percentage (%)</option>
              <option value="USD">Fixed Amount (USD)</option>
            </select>
          </div>
        </div>
      )}
      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
      >
        Add Condition
      </button>
    </form>
  );
};

export default ContractManagement; 