import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type NotificationType = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  dismissible?: boolean;
  createdAt: number;
}

interface NotificationState {
  notifications: Notification[];
  isGlobalLoading: boolean;
  globalLoadingMessage: string;
}

const initialState: NotificationState = {
  notifications: [],
  isGlobalLoading: false,
  globalLoadingMessage: '',
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    // Add a new notification
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'createdAt'>>) => {
      const id = `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const notification: Notification = {
        ...action.payload,
        id,
        createdAt: Date.now(),
      };
      state.notifications.push(notification);
    },

    // Remove a specific notification
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload
      );
    },

    // Clear all notifications
    clearNotifications: (state) => {
      state.notifications = [];
    },

    // Clear notifications by type
    clearNotificationsByType: (state, action: PayloadAction<NotificationType>) => {
      state.notifications = state.notifications.filter(
        (notification) => notification.type !== action.payload
      );
    },

    // Update a notification
    updateNotification: (state, action: PayloadAction<{ id: string; updates: Partial<Notification> }>) => {
      const { id, updates } = action.payload;
      const notificationIndex = state.notifications.findIndex((n) => n.id === id);
      if (notificationIndex !== -1) {
        state.notifications[notificationIndex] = {
          ...state.notifications[notificationIndex],
          ...updates,
        };
      }
    },

    // Set global loading state
    setGlobalLoading: (state, action: PayloadAction<{ loading: boolean; message?: string }>) => {
      state.isGlobalLoading = action.payload.loading;
      state.globalLoadingMessage = action.payload.message || '';
    },

    // Auto-remove expired notifications (called by middleware or timer)
    removeExpiredNotifications: (state) => {
      const now = Date.now();
      state.notifications = state.notifications.filter((notification) => {
        if (notification.duration && notification.duration > 0) {
          return now - notification.createdAt < notification.duration;
        }
        return true; // Keep notifications without duration
      });
    },
  },
});

export const {
  addNotification,
  removeNotification,
  clearNotifications,
  clearNotificationsByType,
  updateNotification,
  setGlobalLoading,
  removeExpiredNotifications,
} = notificationSlice.actions;

// Selectors
export const selectNotifications = (state: { notifications: NotificationState }) =>
  state.notifications.notifications;

export const selectNotificationsByType = (type: NotificationType) =>
  (state: { notifications: NotificationState }) =>
    state.notifications.notifications.filter((n) => n.type === type);

export const selectGlobalLoading = (state: { notifications: NotificationState }) =>
  state.notifications.isGlobalLoading;

export const selectGlobalLoadingMessage = (state: { notifications: NotificationState }) =>
  state.notifications.globalLoadingMessage;

export const selectNotificationCount = (state: { notifications: NotificationState }) =>
  state.notifications.notifications.length;

export const selectNotificationCountByType = (type: NotificationType) =>
  (state: { notifications: NotificationState }) =>
    state.notifications.notifications.filter((n) => n.type === type).length;

export default notificationSlice.reducer; 