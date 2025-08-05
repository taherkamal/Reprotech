import { Supplier, SupplierFormData, SupplierFilter, SupplierSortOptions, SupplierAnalytics } from "../types/supplierTypes";
import { PROCUREMENT_KEYS, PROCUREMENT_CONFIG, SUPPLIER_CATEGORIES } from "../constants/procurementKeys";

// Basic CRUD Operations
export const saveSuppliers = (suppliers: Supplier[]): void => {
  try {
    localStorage.setItem(PROCUREMENT_KEYS.suppliers, JSON.stringify(suppliers));
  } catch (error) {
    console.error('Error saving suppliers to localStorage:', error);
  }
};

export const loadSuppliers = (): Supplier[] => {
  try {
    const raw = localStorage.getItem(PROCUREMENT_KEYS.suppliers);
    if (raw) {
      return JSON.parse(raw);
    }
    
    // Initialize with sample data if no suppliers exist
    const defaultSuppliers: Supplier[] = [
      {
        id: 'SUP-001',
        name: 'VetSupply International',
        email: 'contact@vetsupply.com',
        phone: '+1-555-0123',
        address: '123 Medical Drive, Boston, MA 02101',
        category: 'Pharmaceuticals',
        status: 'active',
        rating: 4.8,
        totalOrders: 24,
        totalSpent: 89500,
        averageDeliveryTime: 7,
        onTimeDeliveryRate: 94.5,
        qualityScore: 9.2,
        paymentTerms: 'Net 30',
        performanceScore: 92,
        lastDelivery: '2025-01-05',
        createdAt: '2024-01-01',
        updatedAt: '2025-01-08'
      },
      {
        id: 'SUP-002', 
        name: 'BioTech Solutions',
        email: 'info@biotechsolutions.com',
        phone: '+1-555-0456',
        address: '456 Science Blvd, San Francisco, CA 94102',
        category: 'Laboratory Supplies',
        status: 'active',
        rating: 4.9,
        totalOrders: 18,
        totalSpent: 76300,
        averageDeliveryTime: 5,
        onTimeDeliveryRate: 96.8,
        qualityScore: 9.5,
        paymentTerms: 'Net 15',
        performanceScore: 95,
        lastDelivery: '2025-01-07',
        createdAt: '2024-02-15',
        updatedAt: '2025-01-08'
      },
      {
        id: 'SUP-003',
        name: 'Lab Equipment Plus',
        email: 'sales@labequipmentplus.com',
        phone: '+1-555-0789',
        address: '789 Industrial Ave, Chicago, IL 60601',
        category: 'Medical Equipment',
        status: 'active',
        rating: 4.6,
        totalOrders: 15,
        totalSpent: 54200,
        averageDeliveryTime: 10,
        onTimeDeliveryRate: 91.2,
        qualityScore: 8.9,
        paymentTerms: 'Net 45',
        performanceScore: 88,
        lastDelivery: '2025-01-03',
        createdAt: '2024-03-10',
        updatedAt: '2025-01-08'
      }
    ];
    
    saveSuppliers(defaultSuppliers);
    return defaultSuppliers;
  } catch (error) {
    console.error('Error loading suppliers from localStorage:', error);
    return [];
  }
};

export const addSupplier = (supplierData: SupplierFormData): Supplier => {
  const suppliers = loadSuppliers();
  const newSupplier: Supplier = {
    id: `SUP-${Date.now()}`,
    name: supplierData.name,
    email: supplierData.email,
    phone: supplierData.phone,
    address: supplierData.address,
    category: supplierData.category,
    paymentTerms: supplierData.paymentTerms || PROCUREMENT_CONFIG.DEFAULT_PAYMENT_TERMS,
    notes: supplierData.notes,
    status: 'pending',
    rating: 0,
    totalOrders: 0,
    totalSpent: 0,
    averageDeliveryTime: PROCUREMENT_CONFIG.DEFAULT_DELIVERY_TIME,
    onTimeDeliveryRate: 0,
    qualityScore: 0,
    performanceScore: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  suppliers.push(newSupplier);
  saveSuppliers(suppliers);
  return newSupplier;
};

export const updateSupplier = (id: string, updater: (supplier: Supplier) => Supplier): Supplier | null => {
  const suppliers = loadSuppliers();
  const index = suppliers.findIndex(s => s.id === id);
  
  if (index === -1) {
    console.warn(`Supplier with id ${id} not found`);
    return null;
  }
  
  const updatedSupplier = updater({
    ...suppliers[index],
    updatedAt: new Date().toISOString()
  });
  
  suppliers[index] = updatedSupplier;
  saveSuppliers(suppliers);
  return updatedSupplier;
};

export const deleteSupplier = (id: string): boolean => {
  const suppliers = loadSuppliers();
  const filteredSuppliers = suppliers.filter(s => s.id !== id);
  
  if (filteredSuppliers.length === suppliers.length) {
    console.warn(`Supplier with id ${id} not found`);
    return false;
  }
  
  saveSuppliers(filteredSuppliers);
  return true;
};

export const findSupplier = (id: string): Supplier | undefined => {
  return loadSuppliers().find(s => s.id === id);
};

export const getSupplierByName = (name: string): Supplier | undefined => {
  return loadSuppliers().find(s => s.name.toLowerCase() === name.toLowerCase());
};

// Advanced Operations
export const filterSuppliers = (filter: SupplierFilter): Supplier[] => {
  let suppliers = loadSuppliers();
  
  if (filter.category) {
    suppliers = suppliers.filter(s => s.category === filter.category);
  }
  
  if (filter.status) {
    suppliers = suppliers.filter(s => s.status === filter.status);
  }
  
  if (filter.minRating !== undefined) {
    suppliers = suppliers.filter(s => (s.rating || 0) >= filter.minRating!);
  }
  
  if (filter.maxDeliveryTime !== undefined) {
    suppliers = suppliers.filter(s => (s.averageDeliveryTime || 0) <= filter.maxDeliveryTime!);
  }
  
  if (filter.searchTerm) {
    const searchLower = filter.searchTerm.toLowerCase();
    suppliers = suppliers.filter(s =>
      s.name.toLowerCase().includes(searchLower) ||
      s.email?.toLowerCase().includes(searchLower) ||
      s.category?.toLowerCase().includes(searchLower) ||
      s.address?.toLowerCase().includes(searchLower)
    );
  }
  
  return suppliers;
};

export const sortSuppliers = (suppliers: Supplier[], sort: SupplierSortOptions): Supplier[] => {
  return [...suppliers].sort((a, b) => {
    let aValue: any = a[sort.field];
    let bValue: any = b[sort.field];
    
    // Handle undefined values
    if (aValue === undefined) aValue = 0;
    if (bValue === undefined) bValue = 0;
    
    // Handle string comparison
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }
    
    if (aValue < bValue) return sort.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sort.direction === 'asc' ? 1 : -1;
    return 0;
  });
};

export const getSupplierAnalytics = (): SupplierAnalytics => {
  const suppliers = loadSuppliers();
  const activeSuppliers = suppliers.filter(s => s.status === 'active');
  
  // Calculate averages
  const totalRating = suppliers.reduce((sum, s) => sum + (s.rating || 0), 0);
  const totalDeliveryTime = suppliers.reduce((sum, s) => sum + (s.averageDeliveryTime || 0), 0);
  
  // Category breakdown
  const categoryCount: Record<string, number> = {};
  suppliers.forEach(s => {
    if (s.category) {
      categoryCount[s.category] = (categoryCount[s.category] || 0) + 1;
    }
  });
  
  const categoryBreakdown = Object.entries(categoryCount).map(([category, count]) => ({
    category,
    count,
    percentage: (count / suppliers.length) * 100
  }));
  
  // Top performers (by performance score)
  const topPerformers = suppliers
    .filter(s => s.performanceScore && s.performanceScore > 0)
    .sort((a, b) => (b.performanceScore || 0) - (a.performanceScore || 0))
    .slice(0, 5)
    .map(s => ({
      supplierId: s.id,
      supplierName: s.name,
      totalOrders: s.totalOrders || 0,
      totalSpent: s.totalSpent || 0,
      averageDeliveryTime: s.averageDeliveryTime || 0,
      onTimeDeliveryRate: s.onTimeDeliveryRate || 0,
      qualityScore: s.qualityScore || 0,
      rating: s.rating || 0,
      lastOrderDate: s.lastDelivery,
      performanceTrend: 'stable' as const // This would be calculated based on historical data
    }));
  
  // Mock performance trends (in real app, this would come from historical data)
  const performanceTrends = [
    { month: '2024-09', averageRating: 4.6, averageDeliveryTime: 8.2, supplierCount: suppliers.length },
    { month: '2024-10', averageRating: 4.7, averageDeliveryTime: 7.8, supplierCount: suppliers.length },
    { month: '2024-11', averageRating: 4.7, averageDeliveryTime: 7.5, supplierCount: suppliers.length },
    { month: '2024-12', averageRating: 4.8, averageDeliveryTime: 7.2, supplierCount: suppliers.length },
    { month: '2025-01', averageRating: suppliers.length > 0 ? totalRating / suppliers.length : 0, averageDeliveryTime: suppliers.length > 0 ? totalDeliveryTime / suppliers.length : 0, supplierCount: suppliers.length }
  ];
  
  return {
    totalSuppliers: suppliers.length,
    activeSuppliers: activeSuppliers.length,
    averageRating: suppliers.length > 0 ? totalRating / suppliers.length : 0,
    averageDeliveryTime: suppliers.length > 0 ? totalDeliveryTime / suppliers.length : 0,
    topPerformers,
    categoryBreakdown,
    performanceTrends
  };
};

// Utility Functions
export const getSupplierCategories = (): string[] => {
  return [...SUPPLIER_CATEGORIES];
};

export const validateSupplierData = (data: SupplierFormData): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.name.trim()) {
    errors.push('Supplier name is required');
  }
  
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Invalid email format');
  }
  
  if (!data.category) {
    errors.push('Category is required');
  }
  
  if (data.category && !SUPPLIER_CATEGORIES.includes(data.category as any)) {
    errors.push('Invalid category selected');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const updateSupplierPerformance = (id: string, orderValue: number, deliveryTime: number, qualityRating: number): void => {
  updateSupplier(id, (supplier) => {
    const newTotalOrders = (supplier.totalOrders || 0) + 1;
    const newTotalSpent = (supplier.totalSpent || 0) + orderValue;
    
    // Calculate new averages
    const oldAvgDeliveryTime = supplier.averageDeliveryTime || PROCUREMENT_CONFIG.DEFAULT_DELIVERY_TIME;
    const newAvgDeliveryTime = ((oldAvgDeliveryTime * (newTotalOrders - 1)) + deliveryTime) / newTotalOrders;
    
    const oldQualityScore = supplier.qualityScore || 0;
    const newQualityScore = ((oldQualityScore * (newTotalOrders - 1)) + qualityRating) / newTotalOrders;
    
    // Calculate performance score (0-100)
    const deliveryScore = Math.max(0, 100 - (newAvgDeliveryTime * 5)); // Penalty for long delivery times
    const qualityScorePercent = (newQualityScore / 10) * 100; // Convert 0-10 to percentage
    const performanceScore = (deliveryScore + qualityScorePercent) / 2;
    
    return {
      ...supplier,
      totalOrders: newTotalOrders,
      totalSpent: newTotalSpent,
      averageDeliveryTime: newAvgDeliveryTime,
      qualityScore: newQualityScore,
      performanceScore: performanceScore,
      lastDelivery: new Date().toISOString().split('T')[0],
      rating: Math.min(5, Math.max(1, performanceScore / 20)) // Convert to 1-5 rating
    };
  });
};

export const bulkUpdateSupplierStatus = (supplierIds: string[], status: 'active' | 'inactive' | 'pending'): void => {
  const suppliers = loadSuppliers();
  const updatedSuppliers = suppliers.map(supplier => 
    supplierIds.includes(supplier.id) 
      ? { ...supplier, status, updatedAt: new Date().toISOString() }
      : supplier
  );
  saveSuppliers(updatedSuppliers);
};

export const exportSuppliers = (): string => {
  const suppliers = loadSuppliers();
  return JSON.stringify(suppliers, null, 2);
};

export const importSuppliers = (jsonData: string): { success: boolean; imported: number; errors: string[] } => {
  try {
    const importedSuppliers: Supplier[] = JSON.parse(jsonData);
    const errors: string[] = [];
    const validSuppliers: Supplier[] = [];
    
    importedSuppliers.forEach((supplier, index) => {
      if (!supplier.id || !supplier.name) {
        errors.push(`Supplier at index ${index}: Missing required fields (id, name)`);
        return;
      }
      
      if (findSupplier(supplier.id)) {
        errors.push(`Supplier at index ${index}: ID ${supplier.id} already exists`);
        return;
      }
      
      validSuppliers.push({
        ...supplier,
        createdAt: supplier.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    });
    
    if (validSuppliers.length > 0) {
      const existingSuppliers = loadSuppliers();
      saveSuppliers([...existingSuppliers, ...validSuppliers]);
    }
    
    return {
      success: validSuppliers.length > 0,
      imported: validSuppliers.length,
      errors
    };
  } catch (error) {
    return {
      success: false,
      imported: 0,
      errors: ['Invalid JSON format']
    };
  }
}; 