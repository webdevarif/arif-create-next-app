'use server';

import { auth } from '@/app/[locale]/lib/auth';
import { NotificationService } from '@/app/[locale]/services/notifications';
import { NotificationFilters, NotificationResponse, NotificationStatsResponse } from '@/app/[locale]/types/notifications';

/**
 * Get user notifications
 */
export async function getUserNotifications(
  filters: NotificationFilters = {}
): Promise<NotificationResponse> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Authentication required' };
    }

    const result = await NotificationService.getUserNotifications(
      parseInt(session.user.id, 10),
      filters
    );

    return result;

  } catch (error) {
    console.error('[NotificationActions] Error getting notifications:', error);
    return { success: false, error: 'Failed to fetch notifications' };
  }
}

/**
 * Get notification statistics
 */
export async function getNotificationStats(): Promise<NotificationStatsResponse> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Authentication required' };
    }

    const result = await NotificationService.getNotificationStats(
      parseInt(session.user.id, 10)
    );

    return result;

  } catch (error) {
    console.error('[NotificationActions] Error getting notification stats:', error);
    return { success: false, error: 'Failed to fetch notification statistics' };
  }
}

/**
 * Mark notification as read
 */
export async function markNotificationAsRead(
  notificationId: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Authentication required' };
    }

    const result = await NotificationService.markAsRead(
      notificationId,
      parseInt(session.user.id, 10)
    );

    return result;

  } catch (error) {
    console.error('[NotificationActions] Error marking notification as read:', error);
    return { success: false, error: 'Failed to mark notification as read' };
  }
}

/**
 * Mark all notifications as read
 */
export async function markAllNotificationsAsRead(
  category?: string
): Promise<{ success: boolean; updatedCount?: number; error?: string }> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Authentication required' };
    }

    const result = await NotificationService.markAllAsRead(
      parseInt(session.user.id, 10),
      category
    );

    return result;

  } catch (error) {
    console.error('[NotificationActions] Error marking all notifications as read:', error);
    return { success: false, error: 'Failed to mark all notifications as read' };
  }
}

/**
 * Delete notification
 */
export async function deleteNotification(
  notificationId: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Authentication required' };
    }

    const result = await NotificationService.deleteNotification(
      notificationId,
      parseInt(session.user.id, 10)
    );

    return result;

  } catch (error) {
    console.error('[NotificationActions] Error deleting notification:', error);
    return { success: false, error: 'Failed to delete notification' };
  }
} 