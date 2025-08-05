/**
 * Production Backend Hook - React hook for backend integration
 * Provides easy access to all backend services with React state management
 */

import { useState, useEffect, useCallback } from 'react';
import { productionBackend, AuthResponse, Customer, Employee } from '../services/productionBackendService';

// ===== AUTHENTICATION HOOK =====
export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is already authenticated
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('reprotech_auth_user');
    
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      } catch (err) {
        console.error('Error parsing user data:', err);
        localStorage.removeItem('access_token');
        localStorage.removeItem('reprotech_auth_user');
      }
    }
    setLoading(false);
  }, []);

  const devLogin = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await productionBackend.devLogin();
      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
      }
      return response;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productionBackend.login({ email, password });
      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
      }
      return response;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await productionBackend.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);
    }
  }, []);

  return {
    isAuthenticated,
    user,
    loading,
    error,
    devLogin,
    login,
    logout,
  };
};

// ===== BACKEND HEALTH HOOK =====
export const useBackendHealth = () => {
  const [health, setHealth] = useState<any>(null);
  const [isHealthy, setIsHealthy] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const healthData = await productionBackend.healthCheck();
      setHealth(healthData);
      setIsHealthy(healthData.status === 'healthy');
    } catch (err: any) {
      setError(err.message);
      setIsHealthy(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return {
    health,
    isHealthy,
    loading,
    error,
    refetch: checkHealth,
  };
};

// ===== CUSTOMERS HOOK =====
export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productionBackend.getCustomers(params);
      setCustomers(response.data);
      setTotal(response.total);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createCustomer = useCallback(async (customer: Partial<Customer>) => {
    setError(null);
    try {
      const newCustomer = await productionBackend.createCustomer(customer);
      setCustomers(prev => [newCustomer, ...prev]);
      return newCustomer;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return {
    customers,
    total,
    loading,
    error,
    fetchCustomers,
    createCustomer,
  };
};

// ===== EMPLOYEES HOOK =====
export const useEmployees = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEmployees = useCallback(async (params?: {
    department?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productionBackend.getEmployees(params);
      setEmployees(response.employees);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createEmployee = useCallback(async (employee: Partial<Employee>) => {
    setError(null);
    try {
      const newEmployee = await productionBackend.createEmployee(employee);
      setEmployees(prev => [newEmployee, ...prev]);
      return newEmployee;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  return {
    employees,
    pagination,
    loading,
    error,
    fetchEmployees,
    createEmployee,
  };
};

// ===== SELECTORS HOOK =====
export const useSelectors = () => {
  const [availableSelectors, setAvailableSelectors] = useState<string[]>([]);
  const [selectorOptions, setSelectorOptions] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAvailableSelectors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await productionBackend.getAvailableSelectors();
      setAvailableSelectors(response.selectors);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSelectorOptions = useCallback(async (selectorType: string) => {
    setError(null);
    try {
      const options = await productionBackend.getSelectorOptions(selectorType);
      setSelectorOptions(prev => ({
        ...prev,
        [selectorType]: options
      }));
      return options;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const searchSelector = useCallback(async (selectorType: string, query: string) => {
    try {
      return await productionBackend.searchSelector(selectorType, query);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchAvailableSelectors();
  }, [fetchAvailableSelectors]);

  return {
    availableSelectors,
    selectorOptions,
    loading,
    error,
    fetchSelectorOptions,
    searchSelector,
  };
};

// ===== ANALYTICS HOOK =====
export const useAnalytics = () => {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productionBackend.getAnalyticsDashboard();
      setDashboardData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return {
    dashboardData,
    loading,
    error,
    refetch: fetchDashboard,
  };
};

// ===== GENERIC DATA HOOK =====
export const useBackendData = <T = any>(endpoint: string, params?: any) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Use the get method from the service
      const response = await (productionBackend as any).get(endpoint, params);
      setData(response);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};
