export interface Supplier {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  category?: string;
  performanceScore?: number;
  lastDelivery?: string;
  averageDeliveryTime?: number;
  status?: 'active' | 'inactive' | 'pending';
  rating?: number;
  totalOrders?: number;
  totalSpent?: number;
  onTimeDeliveryRate?: number;
  qualityScore?: number;
  paymentTerms?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SupplierFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  category: string;
  paymentTerms?: string;
  notes?: string;
}

export interface SupplierPerformance {
  supplierId: string;
  supplierName: string;
  totalOrders: number;
  totalSpent: number;
  averageDeliveryTime: number;
  onTimeDeliveryRate: number;
  qualityScore: number;
  rating: number;
  lastOrderDate?: string;
  performanceTrend: 'improving' | 'stable' | 'declining';
}

export interface SupplierFilter {
  category?: string;
  status?: string;
  minRating?: number;
  maxDeliveryTime?: number;
  searchTerm?: string;
}

export interface SupplierSortOptions {
  field: 'name' | 'rating' | 'totalOrders' | 'totalSpent' | 'averageDeliveryTime' | 'createdAt';
  direction: 'asc' | 'desc';
}

export interface SupplierAnalytics {
  totalSuppliers: number;
  activeSuppliers: number;
  averageRating: number;
  averageDeliveryTime: number;
  topPerformers: SupplierPerformance[];
  categoryBreakdown: {
    category: string;
    count: number;
    percentage: number;
  }[];
  performanceTrends: {
    month: string;
    averageRating: number;
    averageDeliveryTime: number;
    supplierCount: number;
  }[];
} 