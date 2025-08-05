import { useState, useEffect, useCallback } from 'react';
import { 
  unifiedNotificationService, 
  UnifiedNotification, 
  ModuleStats,
  AlertConfiguration
} from '@/services/unifiedNotificationService';

// Hook return type
interface UseUnifiedNotificationsReturn {
  // Notifications data
  notifications: UnifiedNotification[];
  unreadCount: number;
  totalCount: number;
  criticalCount: number;
  
  // Module-specific data
  moduleStats: ModuleStats[];
  getModuleNotifications: (module: string) => UnifiedNotification[];
  getModuleUnreadCount: (module: string) => number;
  getModuleCriticalCount: (module: string) => number;
  
  // Alert configurations
  alertConfigurations: AlertConfiguration[];
  
  // Action methods
  addNotification: (notification: Omit<UnifiedNotification, 'id' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  markModuleAsRead: (module: string) => void;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
  clearModuleNotifications: (module: string) => void;
  
  // Alert management
  updateAlertConfiguration: (alertId: string, updates: Partial<AlertConfiguration>) => void;
  enableAlert: (alertId: string) => void;
  disableAlert: (alertId: string) => void;
  
  // System status
  isConnected: boolean;
  lastUpdate: Date;
  
  // Utility methods
  triggerTestAlert: (module: string, type: string) => void;
  refreshStats: () => void;
  
  // Filtering helpers
  getNotificationsByPriority: (priority: string) => UnifiedNotification[];
  getNotificationsByCategory: (category: string) => UnifiedNotification[];
  getNotificationsByDateRange: (startDate: Date, endDate: Date) => UnifiedNotification[];
  
  // Quick alert methods for modules
  hr: {
    notifyPayrollOverrun: (data: any) => void;
    notifyVisaExpiry: (data: any) => void;
    notifyContractExpiry: (data: any) => void;
  };
  finance: {
    notifyBudgetOverrun: (data: any) => void;
    notifyInvoiceOverdue: (data: any) => void;
    notifyLargeExpense: (data: any) => void;
  };
  lab: {
    notifyCriticalResult: (data: any) => void;
    notifyEquipmentFailure: (data: any) => void;
    notifySampleContamination: (data: any) => void;
  };
  inventory: {
    notifyLowStock: (data: any) => void;
    notifyCriticalShortage: (data: any) => void;
    notifyExpiryWarning: (data: any) => void;
  };
  reproduction: {
    notifyPregnancyCheck: (data: any) => void;
    notifyEmbryoAlert: (data: any) => void;
    notifyTemperatureAlert: (data: any) => void;
  };
}

export const useUnifiedNotifications = (): UseUnifiedNotificationsReturn => {
  const [notifications, setNotifications] = useState<UnifiedNotification[]>([]);
  const [moduleStats, setModuleStats] = useState<ModuleStats[]>([]);
  const [alertConfigurations, setAlertConfigurations] = useState<AlertConfiguration[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Subscribe to notifications
  useEffect(() => {
    const unsubscribe = unifiedNotificationService.subscribe((newNotifications) => {
      setNotifications(newNotifications);
      setLastUpdate(new Date());
    });
    
    // Load initial data
    setModuleStats(unifiedNotificationService.getModuleStats());
    setAlertConfigurations(unifiedNotificationService.getAlertConfigurations());
    setIsConnected(unifiedNotificationService.isConnected());
    
    return unsubscribe;
  }, []);

  // Update module stats when notifications change
  useEffect(() => {
    setModuleStats(unifiedNotificationService.getModuleStats());
  }, [notifications]);

  // Computed values
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const totalCount = notifications.length;
  const criticalCount = notifications.filter(n => n.priority === 'critical').length;

  // Module-specific methods
  const getModuleNotifications = useCallback((module: string) => {
    return notifications.filter(n => n.module === module);
  }, [notifications]);

  const getModuleUnreadCount = useCallback((module: string) => {
    return notifications.filter(n => n.module === module && !n.isRead).length;
  }, [notifications]);

  const getModuleCriticalCount = useCallback((module: string) => {
    return notifications.filter(n => n.module === module && n.priority === 'critical').length;
  }, [notifications]);

  // Action methods
  const addNotification = useCallback((notification: Omit<UnifiedNotification, 'id' | 'timestamp'>) => {
    const fullNotification: UnifiedNotification = {
      ...notification,
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    };
    unifiedNotificationService.addNotification(fullNotification);
  }, []);

  const markAsRead = useCallback((id: string) => {
    unifiedNotificationService.markAsRead(id);
  }, []);

  const markAllAsRead = useCallback(() => {
    unifiedNotificationService.markAllAsRead();
  }, []);

  const markModuleAsRead = useCallback((module: string) => {
    const moduleNotifications = getModuleNotifications(module);
    moduleNotifications.forEach(notification => {
      if (!notification.isRead) {
        markAsRead(notification.id);
      }
    });
  }, [getModuleNotifications, markAsRead]);

  const removeNotification = useCallback((id: string) => {
    unifiedNotificationService.removeNotification(id);
  }, []);

  const clearAllNotifications = useCallback(() => {
    unifiedNotificationService.clearAllNotifications();
  }, []);

  const clearModuleNotifications = useCallback((module: string) => {
    const moduleNotifications = getModuleNotifications(module);
    moduleNotifications.forEach(notification => {
      removeNotification(notification.id);
    });
  }, [getModuleNotifications, removeNotification]);

  // Alert management
  const updateAlertConfiguration = useCallback((alertId: string, updates: Partial<AlertConfiguration>) => {
    unifiedNotificationService.updateAlertConfiguration(alertId, updates);
    setAlertConfigurations(unifiedNotificationService.getAlertConfigurations());
  }, []);

  const enableAlert = useCallback((alertId: string) => {
    updateAlertConfiguration(alertId, { enabled: true });
  }, [updateAlertConfiguration]);

  const disableAlert = useCallback((alertId: string) => {
    updateAlertConfiguration(alertId, { enabled: false });
  }, [updateAlertConfiguration]);

  // System methods
  const triggerTestAlert = useCallback((module: string, type: string) => {
    unifiedNotificationService.triggerTestAlert(module, type);
  }, []);

  const refreshStats = useCallback(() => {
    setModuleStats(unifiedNotificationService.getModuleStats());
    setAlertConfigurations(unifiedNotificationService.getAlertConfigurations());
    setIsConnected(unifiedNotificationService.isConnected());
    setLastUpdate(new Date());
  }, []);

  // Filtering helpers
  const getNotificationsByPriority = useCallback((priority: string) => {
    return notifications.filter(n => n.priority === priority);
  }, [notifications]);

  const getNotificationsByCategory = useCallback((category: string) => {
    return notifications.filter(n => n.category === category);
  }, [notifications]);

  const getNotificationsByDateRange = useCallback((startDate: Date, endDate: Date) => {
    return notifications.filter(n => 
      n.timestamp >= startDate && n.timestamp <= endDate
    );
  }, [notifications]);

  // Quick alert methods for modules
  const hr = {
    notifyPayrollOverrun: (data: any) => {
      addNotification({
        type: 'error',
        title: 'Payroll Budget Overrun',
        message: `Payroll budget exceeded by ${data.percentage}%`,
        module: 'hr',
        category: 'payroll_overrun',
        priority: 'high',
        isRead: false,
        persistent: true,
        data,
        relatedEntity: data.employee ? {
          type: 'employee',
          id: data.employee.id,
          name: data.employee.name
        } : undefined
      });
    },
    
    notifyVisaExpiry: (data: any) => {
      addNotification({
        type: 'warning',
        title: 'Visa Expiry Warning',
        message: `${data.employeeName}'s visa expires in ${data.daysToExpiry} days`,
        module: 'hr',
        category: 'visa_expiry',
        priority: data.daysToExpiry < 15 ? 'critical' : 'high',
        isRead: false,
        persistent: true,
        data,
        relatedEntity: {
          type: 'employee',
          id: data.employeeId,
          name: data.employeeName
        }
      });
    },
    
    notifyContractExpiry: (data: any) => {
      addNotification({
        type: 'warning',
        title: 'Contract Expiry Warning',
        message: `${data.employeeName}'s contract expires in ${data.daysToExpiry} days`,
        module: 'hr',
        category: 'contract_expiry',
        priority: data.daysToExpiry < 30 ? 'high' : 'medium',
        isRead: false,
        persistent: true,
        data,
        relatedEntity: {
          type: 'employee',
          id: data.employeeId,
          name: data.employeeName
        }
      });
    }
  };

  const finance = {
    notifyBudgetOverrun: (data: any) => {
      addNotification({
        type: 'error',
        title: 'Budget Overrun Alert',
        message: `${data.budgetName} budget is ${data.percentageUsed}% utilized`,
        module: 'finance',
        category: 'budget_overrun',
        priority: data.percentageUsed > 0.95 ? 'critical' : 'high',
        isRead: false,
        persistent: true,
        data,
        relatedEntity: data.budgetId ? {
          type: 'budget',
          id: data.budgetId,
          name: data.budgetName
        } : undefined
      });
    },
    
    notifyInvoiceOverdue: (data: any) => {
      addNotification({
        type: 'warning',
        title: 'Overdue Invoice',
        message: `Invoice ${data.invoiceNumber} is ${data.daysOverdue} days overdue`,
        module: 'finance',
        category: 'invoice_overdue',
        priority: data.daysOverdue > 30 ? 'high' : 'medium',
        isRead: false,
        persistent: true,
        data,
        relatedEntity: {
          type: 'invoice',
          id: data.invoiceId,
          name: data.invoiceNumber
        }
      });
    },
    
    notifyLargeExpense: (data: any) => {
      addNotification({
        type: 'info',
        title: 'Large Expense Alert',
        message: `Large expense of ${data.amount} in ${data.category}`,
        module: 'finance',
        category: 'large_expense',
        priority: data.amount > 50000 ? 'high' : 'medium',
        isRead: false,
        data
      });
    }
  };

  const lab = {
    notifyCriticalResult: (data: any) => {
      addNotification({
        type: 'critical',
        title: 'Critical Lab Result',
        message: `Critical result for ${data.animalId}: ${data.result}`,
        module: 'lab',
        category: 'critical_result',
        priority: 'critical',
        isRead: false,
        persistent: true,
        data,
        relatedEntity: {
          type: 'animal',
          id: data.animalId,
          name: data.animalName || data.animalId
        }
      });
    },
    
    notifyEquipmentFailure: (data: any) => {
      addNotification({
        type: 'error',
        title: 'Equipment Failure',
        message: `${data.equipmentName} has failed and requires attention`,
        module: 'lab',
        category: 'equipment_failure',
        priority: 'critical',
        isRead: false,
        persistent: true,
        data
      });
    },
    
    notifySampleContamination: (data: any) => {
      addNotification({
        type: 'warning',
        title: 'Sample Contamination',
        message: `Sample ${data.sampleId} shows contamination`,
        module: 'lab',
        category: 'sample_contamination',
        priority: 'high',
        isRead: false,
        persistent: true,
        data,
        relatedEntity: {
          type: 'sample',
          id: data.sampleId,
          name: data.sampleName || data.sampleId
        }
      });
    }
  };

  const inventory = {
    notifyLowStock: (data: any) => {
      addNotification({
        type: 'warning',
        title: 'Low Stock Alert',
        message: `${data.itemName} has only ${data.quantity} units remaining`,
        module: 'inventory',
        category: 'low_stock',
        priority: data.quantity < 5 ? 'high' : 'medium',
        isRead: false,
        data,
        relatedEntity: {
          type: 'inventory',
          id: data.itemId,
          name: data.itemName
        }
      });
    },
    
    notifyCriticalShortage: (data: any) => {
      addNotification({
        type: 'critical',
        title: 'Critical Shortage',
        message: `${data.itemName} is critically low (${data.quantity} units)`,
        module: 'inventory',
        category: 'critical_shortage',
        priority: 'critical',
        isRead: false,
        persistent: true,
        data,
        relatedEntity: {
          type: 'inventory',
          id: data.itemId,
          name: data.itemName
        }
      });
    },
    
    notifyExpiryWarning: (data: any) => {
      addNotification({
        type: 'warning',
        title: 'Item Expiry Warning',
        message: `${data.itemName} expires in ${data.daysToExpiry} days`,
        module: 'inventory',
        category: 'expiry_warning',
        priority: data.daysToExpiry < 3 ? 'high' : 'medium',
        isRead: false,
        persistent: data.daysToExpiry < 3,
        data,
        relatedEntity: {
          type: 'inventory',
          id: data.itemId,
          name: data.itemName
        }
      });
    }
  };

  const reproduction = {
    notifyPregnancyCheck: (data: any) => {
      addNotification({
        type: 'info',
        title: 'Pregnancy Check Due',
        message: `${data.daysSinceTransfer}-day check due for transfer ${data.transferId}`,
        module: 'reproduction',
        category: 'pregnancy_check',
        priority: 'medium',
        isRead: false,
        data,
        relatedEntity: {
          type: 'transfer',
          id: data.transferId,
          name: data.transferId
        }
      });
    },
    
    notifyEmbryoAlert: (data: any) => {
      addNotification({
        type: 'warning',
        title: 'Embryo Development Alert',
        message: `Embryo ${data.embryoId} showing ${data.alertType}`,
        module: 'reproduction',
        category: 'embryo_alert',
        priority: data.severity === 'critical' ? 'critical' : 'high',
        isRead: false,
        persistent: data.severity === 'critical',
        data
      });
    },
    
    notifyTemperatureAlert: (data: any) => {
      addNotification({
        type: 'critical',
        title: 'Temperature Alert',
        message: `Incubator ${data.incubatorId} temperature deviation: ${data.deviation}°C`,
        module: 'reproduction',
        category: 'temperature_alert',
        priority: 'critical',
        isRead: false,
        persistent: true,
        data
      });
    }
  };

  return {
    // Notifications data
    notifications,
    unreadCount,
    totalCount,
    criticalCount,
    
    // Module-specific data
    moduleStats,
    getModuleNotifications,
    getModuleUnreadCount,
    getModuleCriticalCount,
    
    // Alert configurations
    alertConfigurations,
    
    // Action methods
    addNotification,
    markAsRead,
    markAllAsRead,
    markModuleAsRead,
    removeNotification,
    clearAllNotifications,
    clearModuleNotifications,
    
    // Alert management
    updateAlertConfiguration,
    enableAlert,
    disableAlert,
    
    // System status
    isConnected,
    lastUpdate,
    
    // Utility methods
    triggerTestAlert,
    refreshStats,
    
    // Filtering helpers
    getNotificationsByPriority,
    getNotificationsByCategory,
    getNotificationsByDateRange,
    
    // Quick alert methods for modules
    hr,
    finance,
    lab,
    inventory,
    reproduction
  };
};

// Hook for module-specific notifications
export const useModuleNotifications = (module: string) => {
  const {
    notifications,
    getModuleNotifications,
    getModuleUnreadCount,
    getModuleCriticalCount,
    markModuleAsRead,
    clearModuleNotifications,
    ...rest
  } = useUnifiedNotifications();

  const moduleNotifications = getModuleNotifications(module);
  const moduleUnreadCount = getModuleUnreadCount(module);
  const moduleCriticalCount = getModuleCriticalCount(module);

  return {
    notifications: moduleNotifications,
    unreadCount: moduleUnreadCount,
    criticalCount: moduleCriticalCount,
    markAllAsRead: () => markModuleAsRead(module),
    clearAll: () => clearModuleNotifications(module),
    ...rest
  };
};

// Hook for real-time critical alerts
export const useCriticalAlerts = () => {
  const { notifications, criticalCount } = useUnifiedNotifications();
  const [criticalAlerts, setCriticalAlerts] = useState<UnifiedNotification[]>([]);

  useEffect(() => {
    const critical = notifications.filter(n => n.priority === 'critical' && !n.isRead);
    setCriticalAlerts(critical);
  }, [notifications]);

  return {
    criticalAlerts,
    criticalCount,
    hasCriticalAlerts: criticalCount > 0
  };
};

export default useUnifiedNotifications; 