import React, { useState, useEffect } from 'react';
import { Bell, Check, X, Clock, AlertTriangle } from 'lucide-react';
import { notificationService } from '../../modules/human-resources/services/notificationService';
import { 
  HRNotification, 
  NotificationStats 
} from '../../modules/human-resources/types/notificationTypes';

interface NotificationBadgeProps {
  userId: string;
  onClick?: () => void;
  showDropdown?: boolean;
  maxDropdownItems?: number;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  userId,
  onClick,
  showDropdown = false,
  maxDropdownItems = 5
}) => {
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [recentNotifications, setRecentNotifications] = useState<HRNotification[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load notification stats
  const loadStats = async () => {
    try {
      const [statsData, notificationsData] = await Promise.all([
        notificationService.getNotificationStats(userId),
        notificationService.getNotificationsForUser(userId, { 
          statuses: ['Unread'], 
        })
      ]);
      
      setStats(statsData);
      setRecentNotifications(notificationsData.notifications.slice(0, maxDropdownItems));
    } catch (error) {
      console.error('Error loading notification stats:', error);
    }
  };

  useEffect(() => {
    if (userId) {
      loadStats();
    }
  }, [userId, maxDropdownItems]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!userId) return;

    const handleUpdates = () => {
      loadStats();
    };

    notificationService.subscribeToUpdates(handleUpdates);
    
    return () => {
      notificationService.unsubscribeFromUpdates(handleUpdates);
    };
  }, [userId]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (userId) {
        loadStats();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [userId]);

  const handleBadgeClick = () => {
    if (onClick) {
      onClick();
    } else if (showDropdown) {
      setIsDropdownOpen(!isDropdownOpen);
    }
  };

  const handleMarkAsRead = async (notificationId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setLoading(true);
    try {
      await notificationService.markAsRead(notificationId);
      await loadStats();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllAsRead = async (event: React.MouseEvent) => {
    event.stopPropagation();
    setLoading(true);
    try {
      await notificationService.markAllAsRead(userId);
      await loadStats();
      setIsDropdownOpen(false);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationIcon = (notification: HRNotification) => {
    switch (notification.type) {
      case 'Leave':
        return '🏖️';
      case 'Claim':
        return '💰';
      case 'Contract':
        return '📄';
      case 'Payroll':
        return '💵';
      case 'Document':
        return '📋';
      case 'Compliance':
        return '⚖️';
      case 'Training':
        return '🎓';
      case 'Performance':
        return '📊';
      case 'System':
        return '⚙️';
      default:
        return '📢';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return 'text-red-600';
      case 'High':
        return 'text-orange-600';
      case 'Medium':
        return 'text-yellow-600';
      case 'Low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <div className="relative">
      {/* Notification Bell Button */}
      <button
        onClick={handleBadgeClick}
        className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors"
        title={`${stats?.unreadCount || 0} unread notifications`}
      >
        <Bell className="w-6 h-6" />
        
        {/* Unread Count Badge */}
        {stats && stats.unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
            {stats.unreadCount > 99 ? '99+' : stats.unreadCount}
          </span>
        )}

        {/* Pulse animation for critical notifications */}
        {stats && stats.overdue > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full animate-ping"></span>
        )}
      </button>

      {/* Dropdown */}
      {showDropdown && isDropdownOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Notifications</h3>
                <p className="text-sm text-gray-600">
                  {stats?.unreadCount || 0} unread
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                {stats && stats.unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllAsRead}
                    disabled={loading}
                    className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={() => setIsDropdownOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          {stats && (
            <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
              <div className="flex items-center space-x-4 text-xs text-gray-600">
                <span className="flex items-center space-x-1">
                  <AlertTriangle className="w-3 h-3 text-orange-500" />
                  <span>{stats.actionRequiredCount} require action</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-red-500" />
                  <span>{stats.overdue} overdue</span>
                </span>
              </div>
            </div>
          )}

          {/* Notifications List */}
          <div className="max-h-64 overflow-y-auto">
            {recentNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No unread notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      {/* Icon */}
                      <div className="text-lg mt-0.5">
                        {getNotificationIcon(notification)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="text-sm font-medium text-gray-900 line-clamp-1">
                              {notification.title}
                            </h4>
                            <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                              {notification.message}
                            </p>
                            
                            {/* Meta info */}
                            <div className="flex items-center space-x-2 mt-2 text-xs text-gray-500">
                              <span className={getPriorityColor(notification.priority)}>
                                {notification.priority}
                              </span>
                              <span>•</span>
                              <span>{formatTimeAgo(notification.createdAt)}</span>
                              {notification.actionRequired && (
                                <>
                                  <span>•</span>
                                  <span className="text-orange-600 font-medium">Action Required</span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center space-x-1 ml-2">
                            <button
                              onClick={(e) => handleMarkAsRead(notification.id, e)}
                              disabled={loading}
                              className="p-1 text-gray-400 hover:text-green-600 disabled:opacity-50"
                              title="Mark as read"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Action button */}
                        {notification.actionRequired && notification.actionUrl && (
                          <div className="mt-2">
                            <button
                              onClick={() => {
                                window.open(notification.actionUrl, '_blank');
                                setIsDropdownOpen(false);
                              }}
                              className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                            >
                              {notification.actionLabel || 'Take Action'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
            <button
              onClick={() => {
                if (onClick) onClick();
                setIsDropdownOpen(false);
              }}
              className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              View All Notifications
            </button>
          </div>
        </div>
      )}

      {/* Backdrop */}
      {isDropdownOpen && (
        <div 
          className="fixed inset-0 z-40"
          onClick={() => setIsDropdownOpen(false)}
        />
      )}
    </div>
  );
};

export default NotificationBadge; 