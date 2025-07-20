import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import {
  addNotification,
  removeNotification,
  clearNotifications,
  clearNotificationsByType,
  updateNotification,
  setGlobalLoading,
  removeExpiredNotifications,
  selectNotifications,
  selectGlobalLoading,
  selectGlobalLoadingMessage,
  selectNotificationCount,
  selectNotificationCountByType,
  NotificationType,
  Notification,
} from '@/store/notificationSlice';

export const useNotification = () => {
  const dispatch = useDispatch<AppDispatch>();

  // Selectors
  const notifications = useSelector(selectNotifications);
  const isGlobalLoading = useSelector(selectGlobalLoading);
  const globalLoadingMessage = useSelector(selectGlobalLoadingMessage);
  const notificationCount = useSelector(selectNotificationCount);

  // Helper function to get notification count by type
  const getNotificationCountByType = useCallback(
    (type: NotificationType) => {
      return useSelector(selectNotificationCountByType(type));
    },
    []
  );

  // Success notification
  const success = useCallback(
    (title: string, description?: string, options?: Partial<Notification>) => {
      dispatch(
        addNotification({
          type: 'success',
          title,
          description,
          duration: 5000, // 5 seconds default
          dismissible: true,
          ...options,
        })
      );
    },
    [dispatch]
  );

  // Error notification
  const error = useCallback(
    (title: string, description?: string, options?: Partial<Notification>) => {
      dispatch(
        addNotification({
          type: 'error',
          title,
          description,
          duration: 8000, // 8 seconds default for errors
          dismissible: true,
          ...options,
        })
      );
    },
    [dispatch]
  );

  // Warning notification
  const warning = useCallback(
    (title: string, description?: string, options?: Partial<Notification>) => {
      dispatch(
        addNotification({
          type: 'warning',
          title,
          description,
          duration: 6000, // 6 seconds default
          dismissible: true,
          ...options,
        })
      );
    },
    [dispatch]
  );

  // Info notification
  const info = useCallback(
    (title: string, description?: string, options?: Partial<Notification>) => {
      dispatch(
        addNotification({
          type: 'info',
          title,
          description,
          duration: 4000, // 4 seconds default
          dismissible: true,
          ...options,
        })
      );
    },
    [dispatch]
  );

  // Loading notification (persistent until manually dismissed)
  const loading = useCallback(
    (title: string, description?: string, options?: Partial<Notification>) => {
      dispatch(
        addNotification({
          type: 'loading',
          title,
          description,
          duration: undefined, // No auto-dismiss for loading
          dismissible: false,
          ...options,
        })
      );
    },
    [dispatch]
  );

  // Remove specific notification
  const remove = useCallback(
    (id: string) => {
      dispatch(removeNotification(id));
    },
    [dispatch]
  );

  // Clear all notifications
  const clear = useCallback(() => {
    dispatch(clearNotifications());
  }, [dispatch]);

  // Clear notifications by type
  const clearByType = useCallback(
    (type: NotificationType) => {
      dispatch(clearNotificationsByType(type));
    },
    [dispatch]
  );

  // Update notification
  const update = useCallback(
    (id: string, updates: Partial<Notification>) => {
      dispatch(updateNotification({ id, updates }));
    },
    [dispatch]
  );

  // Set global loading state
  const setLoading = useCallback(
    (loading: boolean, message?: string) => {
      dispatch(setGlobalLoading({ loading, message }));
    },
    [dispatch]
  );

  // Remove expired notifications
  const removeExpired = useCallback(() => {
    dispatch(removeExpiredNotifications());
  }, [dispatch]);

  // Toast-like convenience methods (for easy migration from sonner)
  const toast = {
    success,
    error,
    warning,
    info,
    loading,
  };

  return {
    // State
    notifications,
    isGlobalLoading,
    globalLoadingMessage,
    notificationCount,
    getNotificationCountByType,

    // Actions
    success,
    error,
    warning,
    info,
    loading,
    remove,
    clear,
    clearByType,
    update,
    setLoading,
    removeExpired,

    // Convenience object for easy migration
    toast,
  };
}; 