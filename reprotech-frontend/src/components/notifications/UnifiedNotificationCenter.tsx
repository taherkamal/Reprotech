import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Bell, 
  BellRing, 
  Check, 
  CheckCheck, 
  X, 
  Trash2, 
  Filter,
  Clock,
  AlertCircle,
  CheckCircle,
  Info,
  AlertTriangle,
  Settings,
  Users,
  DollarSign,
  TestTube,
  Package,
  Heart,
  Monitor,
  Zap,
  Shield,
  TrendingUp,
  Calendar,
  Eye,
  Search,
  SlidersHorizontal,
  RefreshCw,
  ArrowRight,
  ExternalLink,
  FileText,
  Activity
} from 'lucide-react';
import { 
  unifiedNotificationService, 
  UnifiedNotification, 
  ModuleStats,
  AlertConfiguration 
} from '@/services/unifiedNotificationService';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface UnifiedNotificationCenterProps {
  className?: string;
  variant?: 'header' | 'sidebar' | 'modal';
  showModuleStats?: boolean;
  showAlertConfig?: boolean;
}

// Module configurations
const moduleConfigs = {
  hr: {
    icon: Users,
    label: 'Human Resources',
    color: 'blue',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    borderColor: 'border-blue-200'
  },
  finance: {
    icon: DollarSign,
    label: 'Finance',
    color: 'green',
    bgColor: 'bg-green-50',
    textColor: 'text-green-700',
    borderColor: 'border-green-200'
  },
  lab: {
    icon: TestTube,
    label: 'Laboratory',
    color: 'purple',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-700',
    borderColor: 'border-purple-200'
  },
  inventory: {
    icon: Package,
    label: 'Inventory',
    color: 'orange',
    bgColor: 'bg-orange-50',
    textColor: 'text-orange-700',
    borderColor: 'border-orange-200'
  },
  reproduction: {
    icon: Heart,
    label: 'Reproduction',
    color: 'pink',
    bgColor: 'bg-pink-50',
    textColor: 'text-pink-700',
    borderColor: 'border-pink-200'
  },
  system: {
    icon: Monitor,
    label: 'System',
    color: 'gray',
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-700',
    borderColor: 'border-gray-200'
  },
  clinical: {
    icon: Activity,
    label: 'Clinical',
    color: 'indigo',
    bgColor: 'bg-indigo-50',
    textColor: 'text-indigo-700',
    borderColor: 'border-indigo-200'
  }
};

// Notification type icons and colors
const typeConfigs = {
  info: { icon: Info, color: 'text-blue-500', bgColor: 'bg-blue-50' },
  success: { icon: CheckCircle, color: 'text-green-500', bgColor: 'bg-green-50' },
  warning: { icon: AlertTriangle, color: 'text-orange-500', bgColor: 'bg-orange-50' },
  error: { icon: AlertCircle, color: 'text-red-500', bgColor: 'bg-red-50' },
  critical: { icon: Zap, color: 'text-red-600', bgColor: 'bg-red-100' }
};

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800'
};

// Individual notification item component
const NotificationItem: React.FC<{
  notification: UnifiedNotification;
  onMarkAsRead: (id: string) => void;
  onRemove: (id: string) => void;
  compact?: boolean;
}> = ({ notification, onMarkAsRead, onRemove, compact = false }) => {
  const { t } = useTranslation();
  const typeConfig = typeConfigs[notification.type];
  const moduleConfig = moduleConfigs[notification.module];
  const TypeIcon = typeConfig.icon;
  const ModuleIcon = moduleConfig.icon;

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return t('notifications.justNow');
    if (diffInMinutes < 60) return t('notifications.minutesAgo', { count: diffInMinutes });
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return t('notifications.hoursAgo', { count: diffInHours });
    
    const diffInDays = Math.floor(diffInHours / 24);
    return t('notifications.daysAgo', { count: diffInDays });
  };

  return (
    <div className={cn(
      'border-b border-gray-100 hover:bg-gray-50 transition-colors',
      !notification.isRead && 'bg-blue-50/30',
      compact ? 'p-2' : 'p-3'
    )}>
      <div className="flex items-start space-x-3">
        {/* Type Icon */}
        <div className={cn(
          'p-1.5 rounded-full flex-shrink-0',
          typeConfig.color,
          typeConfig.bgColor
        )}>
          <TypeIcon className={cn('h-3 w-3', compact && 'h-2.5 w-2.5')} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {/* Module Badge */}
              <div className="flex items-center space-x-2 mb-1">
                <Badge variant="secondary" className={cn(
                  'text-xs px-2 py-0.5',
                  moduleConfig.bgColor,
                  moduleConfig.textColor
                )}>
                  <ModuleIcon className="h-3 w-3 mr-1" />
                  {moduleConfig.label}
                </Badge>
                
                {/* Priority Badge */}
                <Badge className={cn(
                  'text-xs px-2 py-0.5',
                  priorityColors[notification.priority]
                )}>
                  {notification.priority.toUpperCase()}
                </Badge>
              </div>

              {/* Title */}
              <h4 className={cn(
                'font-medium text-gray-900',
                compact ? 'text-xs' : 'text-sm'
              )}>
                {notification.title}
              </h4>
              
              {/* Message */}
              <p className={cn(
                'text-gray-600 mt-1',
                compact ? 'text-xs' : 'text-sm'
              )}>
                {notification.message}
              </p>

              {/* Related Entity */}
              {notification.relatedEntity && (
                <div className="flex items-center mt-1 text-xs text-gray-500">
                  <FileText className="h-3 w-3 mr-1" />
                  {notification.relatedEntity.type}: {notification.relatedEntity.name}
                </div>
              )}

              {/* Actions */}
              {notification.actions && notification.actions.length > 0 && (
                <div className="flex items-center space-x-2 mt-2">
                  {notification.actions.map((action, index) => (
                    <Button
                      key={action.id}
                      variant={action.type === 'primary' ? 'default' : 
                             action.type === 'danger' ? 'destructive' : 'outline'}
                      size="sm"
                      onClick={action.action}
                      className={cn(
                        'text-xs',
                        compact && 'h-6 px-2 text-xs'
                      )}
                    >
                      {action.label}
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </Button>
                  ))}
                </div>
              )}

              {/* Timestamp */}
              <div className="flex items-center mt-2 text-xs text-gray-500">
                <Clock className="h-3 w-3 mr-1" />
                {formatTime(notification.timestamp)}
              </div>
            </div>

            {/* Unread indicator */}
            {!notification.isRead && (
              <div className="h-2 w-2 bg-blue-500 rounded-full mt-1 flex-shrink-0"></div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-1 flex-shrink-0">
          {/* Mark as read */}
          {!notification.isRead && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-gray-400 hover:text-gray-600"
              onClick={() => onMarkAsRead(notification.id)}
              title={t('notifications.markAsRead')}
            >
              <Check className="h-3 w-3" />
            </Button>
          )}

          {/* Remove */}
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-gray-400 hover:text-red-500"
            onClick={() => onRemove(notification.id)}
            title={t('notifications.remove')}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
};

// Module stats component
const ModuleStatsCard: React.FC<{
  stats: ModuleStats;
  onClick: (module: string) => void;
  isSelected: boolean;
}> = ({ stats, onClick, isSelected }) => {
  const moduleConfig = moduleConfigs[stats.module as keyof typeof moduleConfigs];
  const ModuleIcon = moduleConfig.icon;

  return (
    <Card 
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        isSelected && 'ring-2 ring-blue-500'
      )}
      onClick={() => onClick(stats.module)}
    >
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={cn(
              'p-1.5 rounded-full',
              moduleConfig.bgColor
            )}>
              <ModuleIcon className={cn('h-4 w-4', moduleConfig.textColor)} />
            </div>
            <div>
              <h4 className="text-sm font-medium">{moduleConfig.label}</h4>
              <p className="text-xs text-gray-500">
                {stats.totalNotifications} total
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {stats.unreadCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {stats.unreadCount}
              </Badge>
            )}
            {stats.criticalCount > 0 && (
              <Badge variant="destructive" className="text-xs bg-red-600">
                {stats.criticalCount} critical
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Alert configuration component
const AlertConfigPanel: React.FC<{
  configurations: AlertConfiguration[];
  onUpdateConfig: (alertId: string, updates: Partial<AlertConfiguration>) => void;
}> = ({ configurations, onUpdateConfig }) => {
  const { t } = useTranslation();
  const [expandedConfig, setExpandedConfig] = useState<string | null>(null);

  const groupedConfigs = useMemo(() => {
    const groups: { [key: string]: AlertConfiguration[] } = {};
    configurations.forEach(config => {
      if (!groups[config.module]) {
        groups[config.module] = [];
      }
      groups[config.module].push(config);
    });
    return groups;
  }, [configurations]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Alert Configuration</h3>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4 mr-2" />
          Global Settings
        </Button>
      </div>

      {Object.entries(groupedConfigs).map(([module, configs]) => {
        const moduleConfig = moduleConfigs[module as keyof typeof moduleConfigs];
        const ModuleIcon = moduleConfig.icon;

        return (
          <Card key={module}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base">
                <ModuleIcon className="h-5 w-5" />
                <span>{moduleConfig.label}</span>
                <Badge variant="secondary" className="text-xs">
                  {configs.length} alerts
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {configs.map(config => (
                  <div key={config.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          'w-3 h-3 rounded-full',
                          config.enabled ? 'bg-green-500' : 'bg-gray-300'
                        )} />
                        <div>
                          <h4 className="text-sm font-medium">
                            {config.eventType.replace(/_/g, ' ').toUpperCase()}
                          </h4>
                          <p className="text-xs text-gray-500">
                            Priority: {config.priority} | 
                            {config.cooldownPeriod && ` Cooldown: ${config.cooldownPeriod}m`}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onUpdateConfig(config.id, { enabled: !config.enabled })}
                          className={cn(
                            'text-xs',
                            config.enabled ? 'text-green-600' : 'text-gray-400'
                          )}
                        >
                          {config.enabled ? 'Enabled' : 'Disabled'}
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedConfig(
                            expandedConfig === config.id ? null : config.id
                          )}
                        >
                          <SlidersHorizontal className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    {expandedConfig === config.id && (
                      <div className="mt-3 pt-3 border-t bg-gray-50 rounded p-3">
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="font-medium">Priority:</label>
                            <select 
                              value={config.priority}
                              onChange={(e) => onUpdateConfig(config.id, { 
                                priority: e.target.value as any 
                              })}
                              className="mt-1 block w-full rounded border p-1"
                            >
                              <option value="low">Low</option>
                              <option value="medium">Medium</option>
                              <option value="high">High</option>
                              <option value="critical">Critical</option>
                            </select>
                          </div>
                          
                          <div>
                            <label className="font-medium">Cooldown (minutes):</label>
                            <input
                              type="number"
                              value={config.cooldownPeriod || 0}
                              onChange={(e) => onUpdateConfig(config.id, { 
                                cooldownPeriod: parseInt(e.target.value) || 0 
                              })}
                              className="mt-1 block w-full rounded border p-1"
                              min="0"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

// Main component
export const UnifiedNotificationCenter: React.FC<UnifiedNotificationCenterProps> = ({ 
  className = '',
  variant = 'header',
  showModuleStats = false,
  showAlertConfig = false
}) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'notifications' | 'stats' | 'config'>('notifications');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'timestamp' | 'priority'>('timestamp');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [notifications, setNotifications] = useState<UnifiedNotification[]>([]);
  const [moduleStats, setModuleStats] = useState<ModuleStats[]>([]);
  const [alertConfigs, setAlertConfigs] = useState<AlertConfiguration[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  // Subscribe to unified notification service
  useEffect(() => {
    const unsubscribe = unifiedNotificationService.subscribe(setNotifications);
    
    // Load module stats
    setModuleStats(unifiedNotificationService.getModuleStats());
    
    // Load alert configurations
    setAlertConfigs(unifiedNotificationService.getAlertConfigurations());
    
    // Check connection status
    setIsConnected(unifiedNotificationService.isConnected());
    
    return unsubscribe;
  }, []);

  // Update module stats when notifications change
  useEffect(() => {
    setModuleStats(unifiedNotificationService.getModuleStats());
  }, [notifications]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Calculate total counts
  const totalNotifications = notifications.length;
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const criticalCount = notifications.filter(n => n.priority === 'critical').length;

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    return notifications
      .filter(notification => {
        // Module filter
        if (selectedModule !== 'all' && notification.module !== selectedModule) {
          return false;
        }
        
        // Priority filter
        if (selectedPriority !== 'all' && notification.priority !== selectedPriority) {
          return false;
        }
        
        // Search filter
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          return (
            notification.title.toLowerCase().includes(searchLower) ||
            notification.message.toLowerCase().includes(searchLower) ||
            notification.category.toLowerCase().includes(searchLower)
          );
        }
        
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') {
          const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return b.timestamp.getTime() - a.timestamp.getTime();
      });
  }, [notifications, selectedModule, selectedPriority, searchTerm, sortBy]);

  // Action handlers
  const handleMarkAsRead = (id: string) => {
    unifiedNotificationService.markAsRead(id);
  };

  const handleMarkAllAsRead = () => {
    unifiedNotificationService.markAllAsRead();
  };

  const handleRemoveNotification = (id: string) => {
    unifiedNotificationService.removeNotification(id);
  };

  const handleClearAll = () => {
    unifiedNotificationService.clearAllNotifications();
  };

  const handleUpdateAlertConfig = (alertId: string, updates: Partial<AlertConfiguration>) => {
    unifiedNotificationService.updateAlertConfiguration(alertId, updates);
    setAlertConfigs(unifiedNotificationService.getAlertConfigurations());
  };

  const handleRefresh = () => {
    // Trigger a manual refresh
    setModuleStats(unifiedNotificationService.getModuleStats());
    setAlertConfigs(unifiedNotificationService.getAlertConfigurations());
  };

  const handleTestAlert = (module: string, type: string) => {
    unifiedNotificationService.triggerTestAlert(module, type);
  };

  // Render notification button
  const renderNotificationButton = () => (
    <Button
      variant="ghost"
      size="icon"
      className="relative"
      onClick={() => setIsOpen(!isOpen)}
      aria-label={t('notifications.openCenter')}
    >
      {unreadCount > 0 || criticalCount > 0 ? (
        <BellRing className="h-5 w-5" />
      ) : (
        <Bell className="h-5 w-5" />
      )}
      
      {/* Notification badges */}
      {unreadCount > 0 && (
        <Badge 
          variant="destructive" 
          className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </Badge>
      )}
      
      {/* Critical alert indicator */}
      {criticalCount > 0 && (
        <div className="absolute -top-0.5 -right-0.5 h-2 w-2 bg-red-600 rounded-full animate-pulse" />
      )}
      
      {/* Connection status indicator */}
      <div className={cn(
        'absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full',
        isConnected ? 'bg-green-500' : 'bg-gray-300'
      )} />
    </Button>
  );

  // Render module tabs
  const renderModuleTabs = () => (
    <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
      <button
        onClick={() => setSelectedModule('all')}
        className={cn(
          'px-3 py-1 text-xs rounded transition-colors',
          selectedModule === 'all'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        )}
      >
        All ({totalNotifications})
      </button>
      
      {Object.entries(moduleConfigs).map(([module, config]) => {
        const moduleNotifications = notifications.filter(n => n.module === module);
        const moduleUnread = moduleNotifications.filter(n => !n.isRead).length;
        const ModuleIcon = config.icon;
        
        if (moduleNotifications.length === 0) return null;
        
        return (
          <button
            key={module}
            onClick={() => setSelectedModule(module)}
            className={cn(
              'flex items-center px-3 py-1 text-xs rounded transition-colors',
              selectedModule === module
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            <ModuleIcon className="h-3 w-3 mr-1" />
            {config.label}
            {moduleUnread > 0 && (
              <span className="ml-1 bg-red-100 text-red-800 px-1 rounded-full text-xs">
                {moduleUnread}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  // Render main content
  const renderContent = () => {
    switch (activeTab) {
      case 'stats':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              {moduleStats.map(stats => (
                <ModuleStatsCard
                  key={stats.module}
                  stats={stats}
                  onClick={setSelectedModule}
                  isSelected={selectedModule === stats.module}
                />
              ))}
            </div>
          </div>
        );
        
      case 'config':
        return (
          <AlertConfigPanel
            configurations={alertConfigs}
            onUpdateConfig={handleUpdateAlertConfig}
          />
        );
        
      default:
        return (
          <div className="space-y-4">
            {/* Filters */}
            <div className="space-y-3">
              {/* Module filter */}
              {renderModuleTabs()}
              
              {/* Search and controls */}
              <div className="flex items-center space-x-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search notifications..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <select
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="timestamp">Time</option>
                  <option value="priority">Priority</option>
                </select>
              </div>
            </div>
            
            {/* Notifications list */}
            <div className="max-h-96 overflow-y-auto">
              {filteredNotifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Bell className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No notifications found</p>
                </div>
              ) : (
                filteredNotifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkAsRead={handleMarkAsRead}
                    onRemove={handleRemoveNotification}
                    compact={variant === 'sidebar'}
                  />
                ))
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className={cn('relative', className)} ref={dropdownRef}>
      {/* Notification Button */}
      {renderNotificationButton()}

      {/* Notification Dropdown */}
      {isOpen && (
        <div className={cn(
          'absolute right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-[9999]',
          variant === 'modal' ? 'w-[800px]' : 'w-[500px]'
        )}>
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Notifications
              </h3>
              
              {/* Connection status */}
              <div className="flex items-center space-x-2">
                <div className={cn(
                  'flex items-center space-x-1 text-xs',
                  isConnected ? 'text-green-600' : 'text-gray-400'
                )}>
                  <div className={cn(
                    'h-2 w-2 rounded-full',
                    isConnected ? 'bg-green-500' : 'bg-gray-300'
                  )} />
                  <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRefresh}
                  className="p-1"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Tab navigation */}
            <div className="flex items-center space-x-1 mt-3 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('notifications')}
                className={cn(
                  'flex items-center px-3 py-1 text-xs rounded transition-colors',
                  activeTab === 'notifications'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                <Bell className="h-3 w-3 mr-1" />
                Notifications
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="ml-1 text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </button>
              
              {showModuleStats && (
                <button
                  onClick={() => setActiveTab('stats')}
                  className={cn(
                    'flex items-center px-3 py-1 text-xs rounded transition-colors',
                    activeTab === 'stats'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  )}
                >
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Stats
                </button>
              )}
              
              {showAlertConfig && (
                <button
                  onClick={() => setActiveTab('config')}
                  className={cn(
                    'flex items-center px-3 py-1 text-xs rounded transition-colors',
                    activeTab === 'config'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  )}
                >
                  <Settings className="h-3 w-3 mr-1" />
                  Config
                </button>
              )}
            </div>

            {/* Header actions */}
            {activeTab === 'notifications' && (
              <div className="flex items-center space-x-2 mt-3">
                {unreadCount > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleMarkAllAsRead}
                    className="text-xs"
                  >
                    <CheckCheck className="h-3 w-3 mr-1" />
                    Mark All Read
                  </Button>
                )}
                
                {totalNotifications > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearAll}
                    className="text-xs text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Clear All
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            {renderContent()}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200 bg-gray-50 rounded-b-lg">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                {filteredNotifications.length} of {totalNotifications} notifications
                {criticalCount > 0 && (
                  <span className="ml-2 text-red-600 font-medium">
                    {criticalCount} critical
                  </span>
                )}
              </span>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleTestAlert('hr', 'visa-expiry')}
                  className="text-xs"
                >
                  Test Alert
                </Button>
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnifiedNotificationCenter; 