// Notification Types
export type NotificationType = 
  | 'new_order'
  | 'courier_update'
  | 'abandoned_cart'
  | 'subscription_activated'
  | 'subscription_deactivated'
  | 'subscription_expired'
  | 'subscription_update'
  | 'store_verified'
  | 'store_suspended'
  | 'payment_success'
  | 'payment_failed'
  | 'limit_warning'
  | 'limit_exceeded'
  | 'system_maintenance'
  | 'feature_available'
  | 'security_alert';

// Notification Priority Levels
export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

// Notification Categories
export type NotificationCategory = 'orders' | 'courier' | 'subscription' | 'store' | 'payment' | 'system' | 'security';

// Base Notification Interface
export interface BaseNotification {
  id: number;
  user_id: number;
  type: NotificationType;
  title: string;
  message: string;
  data?: string; // JSON string
  entity_type?: string;
  entity_id?: number;
  is_read: boolean;
  is_archived: boolean;
  priority: NotificationPriority;
  category?: NotificationCategory;
  link?: string; // Add this line
  created_at: Date;
  read_at?: Date;
  archived_at?: Date;
}

// Notification Data Interfaces for different types
export interface NewOrderNotificationData {
  order_id: number;
  order_name: string;
  order_phone: string;
  store_name: string;
  store_id: number;
  order_amount?: number;
  order_status: string;
}

export interface CourierUpdateNotificationData {
  order_id: number;
  order_name: string;
  courier_name: string;
  old_status: string;
  new_status: string;
  consignment_id: string;
  tracking_code?: string;
  store_id: number;
}

export interface AbandonedCartNotificationData {
  abandoned_id: number;
  customer_phone: string;
  customer_name?: string;
  store_name: string;
  store_id: number;
  cart_value?: number;
  items_count?: number;
}

export interface SubscriptionNotificationData {
  subscription_id: number;
  plan_name: string;
  old_status?: string;
  new_status: string;
  amount?: number;
  currency?: string;
  next_billing_date?: string;
  reason?: string;
}

export interface SubscriptionUpdateNotificationData {
  oldPlan?: string;
  newPlan: string;
  oldStatus?: string;
  newStatus: string;
  oldEndDate?: string;
  newEndDate?: string;
  oldPaymentStatus?: string;
  newPaymentStatus?: string;
  updatedBy: string;
  billingCycle?: string;
  changes: string[];
}

export interface StoreVerificationNotificationData {
  store_id: number;
  store_name: string;
  store_url: string;
  verification_status: 'verified' | 'suspended' | 'pending';
  reason?: string;
}

export interface PaymentNotificationData {
  transaction_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  status: 'success' | 'failed' | 'pending';
  subscription_id?: number;
  plan_name?: string;
}

export interface LimitWarningNotificationData {
  limit_type: 'orders' | 'customers' | 'otps' | 'stores';
  current_usage: number;
  limit: number;
  percentage_used: number;
  store_id?: number;
  store_name?: string;
}

export interface SystemMaintenanceNotificationData {
  maintenance_type: 'scheduled' | 'emergency';
  start_time: string;
  end_time?: string;
  affected_services: string[];
  description: string;
}

export interface SecurityAlertNotificationData {
  alert_type: 'login_attempt' | 'suspicious_activity' | 'password_change' | 'api_key_regenerated';
  ip_address?: string;
  location?: string;
  device_info?: string;
  timestamp: string;
}

// Notification Template Interface
export interface NotificationTemplate {
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  category: NotificationCategory;
  default_data?: Record<string, any>;
}

// Notification Preferences Interface
export interface NotificationPreferences {
  user_id: number;
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  in_app_notifications: boolean;
  
  // Type-specific preferences
  new_order_notifications: boolean;
  courier_update_notifications: boolean;
  abandoned_cart_notifications: boolean;
  subscription_notifications: boolean;
  store_notifications: boolean;
  payment_notifications: boolean;
  system_notifications: boolean;
  security_notifications: boolean;
  
  // Priority preferences
  low_priority_notifications: boolean;
  normal_priority_notifications: boolean;
  high_priority_notifications: boolean;
  urgent_notifications: boolean;
  
  created_at: Date;
  updated_at: Date;
}

// Notification interface for frontend (string date fields)
export interface Notification extends Omit<BaseNotification, 'created_at' | 'read_at' | 'archived_at'> {
  created_at: string;
  read_at?: string;
  archived_at?: string;
}

// NotificationStats interface for frontend
export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  urgent: number;
  high: number;
  normal: number;
  low: number;
  today: number;
  thisWeek: number;
  thisMonth: number;
}

// Filters for fetching notifications
export interface NotificationFilters {
  page?: number;
  limit?: number;
  is_read?: boolean;
  category?: string;
  priority?: string;
}

// Response for fetching notifications
export interface NotificationResponse {
  success: boolean;
  notifications?: Array<BaseNotification>;
  total?: number;
  error?: string;
}

// Response for notification stats
export interface NotificationStatsResponse {
  success: boolean;
  stats?: any;
  error?: string;
} 

// Options for useNotifications hook
export interface UseNotificationsOptions {
  page?: number;
  limit?: number;
  is_read?: boolean;
  category?: string;
  priority?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
} 