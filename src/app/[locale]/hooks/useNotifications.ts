import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { 
  getUserNotifications, 
  getNotificationStats, 
  markNotificationAsRead, 
  markAllNotificationsAsRead, 
  deleteNotification
} from '@/app/[locale]/actions/notificationActions';
import { NotificationFilters, BaseNotification, Notification, NotificationStats, UseNotificationsOptions } from '@/app/[locale]/types/notifications';

export function useNotifications(options: UseNotificationsOptions = {}) {
  const { data: session } = useSession();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(options.page || 1);
  const [limit, setLimit] = useState(options.limit || 20);

  const fetchNotifications = async () => {
    if (!session?.user?.id) return;

    setLoading(true);
    setError(null);

    try {
      const filters: NotificationFilters = {
        page,
        limit,
        is_read: options.is_read,
        category: options.category,
        priority: options.priority,
      };

      const result = await getUserNotifications(filters);

      if (result.success) {
        setNotifications(
          (result.notifications || []).map(n => ({
            ...n,
            created_at: n.created_at?.toString(),
            read_at: n.read_at?.toString(),
            archived_at: n.archived_at?.toString(),
          }))
        );
        setTotal(result.total || 0);
      } else {
        setError(result.error || 'Failed to fetch notifications');
      }
    } catch (err) {
      setError('Failed to fetch notifications');
      console.error('[useNotifications] Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    if (!session?.user?.id) return;

    try {
      const result = await getNotificationStats();

      if (result.success) {
        setStats(result.stats);
      }
    } catch (err) {
      console.error('[useNotifications] Error fetching stats:', err);
    }
  };

  const markAsRead = async (notificationId: number) => {
    try {
      const result = await markNotificationAsRead(notificationId);

      if (result.success) {
        // Update local state
        setNotifications(prev => 
          prev.map(notification => 
            notification.id === notificationId 
              ? { ...notification, is_read: true, read_at: new Date().toISOString() }
              : notification
          )
        );
        
        // Refresh stats
        fetchStats();
      }
    } catch (err) {
      console.error('[useNotifications] Error marking notification as read:', err);
    }
  };

  const markAllAsRead = async (category?: string) => {
    try {
      const result = await markAllNotificationsAsRead(category);

      if (result.success) {
        // Update local state
        setNotifications(prev => 
          prev.map(notification => ({
            ...notification,
            is_read: true,
            read_at: new Date().toISOString()
          }))
        );
        
        // Refresh stats
        fetchStats();
      }
    } catch (err) {
      console.error('[useNotifications] Error marking all notifications as read:', err);
    }
  };

  const deleteNotificationItem = async (notificationId: number) => {
    try {
      const result = await deleteNotification(notificationId);

      if (result.success) {
        // Remove from local state
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        setTotal(prev => prev - 1);
        
        // Refresh stats
        fetchStats();
      }
    } catch (err) {
      console.error('[useNotifications] Error deleting notification:', err);
    }
  };

  const goToPage = (newPage: number) => {
    setPage(newPage);
  };

  const changeLimit = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1); // Reset to first page when changing limit
  };

  // Initial fetch
  useEffect(() => {
    if (session?.user?.id) {
      fetchNotifications();
      fetchStats();
    }
  }, [session?.user?.id, page, limit, options.is_read, options.category, options.priority]);

  // Auto-refresh if enabled
  useEffect(() => {
    if (!options.autoRefresh || !session?.user?.id) return;

    const interval = setInterval(() => {
      fetchNotifications();
      fetchStats();
    }, options.refreshInterval || 30000); // Default 30 seconds

    return () => clearInterval(interval);
  }, [options.autoRefresh, options.refreshInterval, session?.user?.id]);

  return {
    notifications,
    stats,
    loading,
    error,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNext: page * limit < total,
    hasPrev: page > 1,
    markAsRead,
    markAllAsRead,
    deleteNotificationItem,
    goToPage,
    changeLimit,
    refetch: fetchNotifications,
    refetchStats: fetchStats,
  };
} 