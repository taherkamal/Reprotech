import React, { useState, useRef, useEffect } from 'react';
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
  AlertTriangle
} from 'lucide-react';
import { useNotifications, Notification, NotificationType } from './NotificationProvider';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface NotificationCenterProps {
  className?: string;
}

// Notification type icons
const typeIcons = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle
};

// Notification type colors
const typeColors = {
  info: 'text-blue-500 bg-blue-50',
  success: 'text-green-500 bg-green-50',
  warning: 'text-orange-500 bg-orange-50',
  error: 'text-red-500 bg-red-50'
};

// Individual notification item component
const NotificationItem: React.FC<{
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onRemove: (id: string) => void;
}> = ({ notification, onMarkAsRead, onRemove }) => {
  const { t } = useTranslation();
  const Icon = typeIcons[notification.type];
  const colorClass = typeColors[notification.type];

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
    <div className={`p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
      !notification.read ? 'bg-blue-50/30' : ''
    }`}>
      <div className="flex items-start space-x-3">
        {/* Type Icon */}
        <div className={`p-1.5 rounded-full ${colorClass}`}>
          <Icon className="h-3 w-3" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {/* Title */}
              <h4 className="text-sm font-medium text-gray-900">
                {notification.title}
              </h4>
              
              {/* Message */}
              <p className="text-sm text-gray-600 mt-1">
                {notification.message}
              </p>

              {/* Action Button */}
              {notification.action && (
                <button
                  onClick={notification.action.onClick}
                  className="mt-2 text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  {notification.action.label}
                </button>
              )}

              {/* Timestamp */}
              <div className="flex items-center mt-2 text-xs text-gray-500">
                <Clock className="h-3 w-3 mr-1" />
                {formatTime(notification.timestamp)}
              </div>
            </div>

            {/* Unread indicator */}
            {!notification.read && (
              <div className="h-2 w-2 bg-blue-500 rounded-full mt-1"></div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-1">
          {/* Mark as read */}
          {!notification.read && (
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

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ className = '' }) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<NotificationType | 'all'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications
  } = useNotifications();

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

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => 
    filter === 'all' || notification.type === filter
  );

  // Filter counts
  const getFilterCount = (type: NotificationType | 'all') => {
    if (type === 'all') return notifications.length;
    return notifications.filter(n => n.type === type).length;
  };

  const filterOptions = [
    { value: 'all' as const, label: t('notifications.all'), count: getFilterCount('all') },
    { value: 'info' as const, label: t('notifications.info'), count: getFilterCount('info') },
    { value: 'success' as const, label: t('notifications.success'), count: getFilterCount('success') },
    { value: 'warning' as const, label: t('notifications.warning'), count: getFilterCount('warning') },
    { value: 'error' as const, label: t('notifications.error'), count: getFilterCount('error') }
  ];

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Notification Bell Button */}
      <Button
        variant="ghost"
        size="icon"
        className="relative"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t('notifications.openCenter')}
      >
        {unreadCount > 0 ? (
          <BellRing className="h-5 w-5" />
        ) : (
          <Bell className="h-5 w-5" />
        )}
        
        {/* Unread count badge */}
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-[9998]">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {t('notifications.title')}
              </h3>
              
              {/* Header Actions */}
              <div className="flex items-center space-x-2">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    className="text-xs"
                  >
                    <CheckCheck className="h-3 w-3 mr-1" />
                    {t('notifications.markAllRead')}
                  </Button>
                )}
                
                {notifications.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllNotifications}
                    className="text-xs text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    {t('notifications.clearAll')}
                  </Button>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center space-x-1 mt-3 bg-gray-100 rounded-lg p-1">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  className={`flex-1 px-2 py-1 text-xs rounded transition-colors ${
                    filter === option.value
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {option.label}
                  {option.count > 0 && (
                    <span className="ml-1 text-xs text-gray-500">
                      ({option.count})
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">
                  {filter === 'all' 
                    ? t('notifications.noNotifications')
                    : t('notifications.noNotificationsOfType', { type: filter })
                  }
                </p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={markAsRead}
                  onRemove={removeNotification}
                />
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t border-gray-200 bg-gray-50 rounded-b-lg">
              <p className="text-xs text-gray-500 text-center">
                {t('notifications.totalNotifications', { count: notifications.length })}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter; 