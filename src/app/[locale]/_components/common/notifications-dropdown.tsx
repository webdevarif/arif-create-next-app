'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNotifications } from '@/app/[locale]/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/app/[locale]/lib/utils';
import { toast } from 'sonner';
import { X, ChevronDown, ChevronUp, ExternalLink, Quote } from 'lucide-react';
import { useTranslations } from 'next-intl';

const priorityColors: Record<string, { icon: string; bg: string; dot: string; iconColor: string }> = {
  urgent: {
    icon: 'alertCircle',
    bg: 'bg-red-50',
    dot: 'bg-red-500',
    iconColor: 'text-red-500',
  },
  high: {
    icon: 'alertCircle',
    bg: 'bg-orange-50',
    dot: 'bg-orange-400',
    iconColor: 'text-orange-400',
  },
  normal: {
    icon: 'bell',
    bg: 'bg-blue-50',
    dot: 'bg-blue-500',
    iconColor: 'text-blue-500',
  },
  low: {
    icon: 'bell',
    bg: 'bg-gray-100',
    dot: 'bg-gray-400',
    iconColor: 'text-gray-400',
  },
};

// Utility to strip markdown and extra whitespace
function stripMarkdown(text: string): string {
  if (!text) return '';
  // Remove markdown bold/italic/code, headings, lists, blockquotes, etc.
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1') // bold
    .replace(/\*([^*]+)\*/g, '$1') // italic
    .replace(/`([^`]+)`/g, '$1') // inline code
    .replace(/^#+\s+/gm, '') // headings
    .replace(/^>\s+/gm, '') // blockquotes
    .replace(/^-\s+/gm, '') // lists
    .replace(/\n{2,}/g, '\n') // extra newlines
    .replace(/\s{2,}/g, ' ') // extra spaces
    .trim();
}

const NotificationsDropdown = () => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const limit = 10;
  const {
    notifications,
    stats,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotificationItem,
    refetch,
    total,
    page,
    totalPages,
    hasNext,
    hasPrev,
    goToPage,
  } = useNotifications({
    limit,
    // Show all notifications, not just unread
    // is_read: undefined,
    autoRefresh: true,
    refreshInterval: 30000,
  });

  const unreadCount = stats?.unread || 0;

  const handleMarkAsRead = async (notificationId: number) => {
    await markAsRead(notificationId);
    toast.success(t('notifications.notificationMarkedAsRead'));
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
    toast.success(t('notifications.allNotificationsMarkedAsRead'));
  };

  const handleDeleteNotification = async (notificationId: number) => {
    await deleteNotificationItem(notificationId);
    toast.success(t('notifications.notificationDeleted'));
  };

  const getPriorityAvatar = (priority: string) => {
    const color = priorityColors[priority] || priorityColors['low'];
    const Icon = Icons[color.icon as keyof typeof Icons];
    return (
      <span className={cn('flex items-center justify-center rounded-full h-8 w-8', color.bg)}>
        <Icon className={cn('h-4 w-4', color.iconColor)} />
      </span>
    );
  };

  const getPriorityDotClass = (priority: string) => {
    const color = priorityColors[priority] || priorityColors['low'];
    return color.dot;
  };

  const handleNotificationClick = async (notification: any) => {
    await markAsRead(notification.id);
    if (notification.link) {
      window.location.href = notification.link;
    }
  };

  // Helper to ensure data is always an object with fallback values
  const getTranslationData = (data: any) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      console.log('[NotificationsDropdown] No data or invalid data:', data);
      return {};
    }
    
    // Add fallback values for common variables to prevent translation errors
    const translationData = {
      updatedBy: data.updatedBy || 'System',
      changes: data.changes || '',
      plan: data.plan || '',
      activatedBy: data.activatedBy || 'System',
      deactivatedBy: data.deactivatedBy || 'System',
      reason: data.reason || '',
      expiredDate: data.expiredDate || '',
      ...data
    };
    
    // console.log('[NotificationsDropdown] Translation data:', translationData);
    return translationData;
  };

  // Helper to handle both translation keys and actual text
  const getNotificationText = (text: string, data: any) => {
    // Check if the text looks like a translation key (contains dots, is short, and no spaces)
    const isTranslationKey = text.includes('.') && text.length < 50 && !text.includes(' ');
    
    if (isTranslationKey) {
      try {
        return t(text, data);
      } catch (error) {
        console.log('[NotificationsDropdown] Translation failed for key:', text, 'Error:', error);
        // If translation fails, return the original text
        return text;
      }
    } else {
      // If it's not a translation key (contains spaces or is long), return the text as is
      // console.log('[NotificationsDropdown] Treating as plain text:', text);
      return text;
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 relative"
          onClick={() => setIsOpen(!isOpen)}
        >
          <Icons.bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              className="h-5 min-w-5 rounded-full px-1 inline-flex justify-center items-center text-xs tabular-nums absolute -top-2 -right-2"
              variant="destructive"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
          <span className="sr-only">Toggle notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-80 p-0 shadow-xl rounded-xl">
        <div className="p-3 border-b flex items-center justify-between">
          <DropdownMenuLabel className="text-base font-semibold pl-0">{t('notifications.title')}</DropdownMenuLabel>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="h-6 px-2 text-xs"
            >
              {t('notifications.markAllRead')}
            </Button>
          )}
        </div>
        <ScrollArea className="h-80">
          {loading ? (
            <div className="flex items-center justify-center p-6">
              <Icons.loader className="h-4 w-4 animate-spin" />
              <span className="ml-2 text-sm text-muted-foreground">{t('notifications.loading')}</span>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <Icons.bell className="h-7 w-7 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">{t('notifications.noNotifications')}</p>
              <p className="text-xs text-muted-foreground">{t('notifications.allCaughtUp')}</p>
            </div>
          ) : (
            <div>
              {notifications.map((notification) => {
                const dotClass = getPriorityDotClass(notification.priority);
                const isExpanded = expandedId === notification.id;
                return (
                                    <div
                    key={notification.id}
                    className={cn(
                      'relative flex flex-col border-l-4',
                      notification.is_read 
                        ? 'bg-white border-l-transparent hover:bg-gray-50' 
                        : 'bg-blue-50/30 border-l-blue-500 hover:bg-blue-50/50',
                      notification.link ? 'cursor-pointer' : '',
                    )}
                    style={{ minHeight: 64 }}
                    onMouseEnter={() => setHoveredId(notification.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    {/* Main notification content */}
                    <div 
                      className="flex items-start gap-3 px-3 py-2 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : notification.id)}
                    >
                      {/* Avatar with icon */}
                      <div className="flex-shrink-0 mt-0.5">
                        {getPriorityAvatar(notification.priority)}
                      </div>
                      {/* Main content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <span className={cn(
                            "font-semibold text-xs truncate max-w-[120px]",
                            notification.is_read ? "text-muted-foreground" : "text-foreground"
                          )} title={getNotificationText(notification.title, getTranslationData(notification.data))}>
                            {getNotificationText(notification.title, getTranslationData(notification.data))}
                          </span>
                          {!notification.is_read && (
                            <span className={cn('ml-1 h-1.5 w-1.5 rounded-full inline-block', dotClass)} />
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5 text-left line-clamp-1">
                          {stripMarkdown(getNotificationText(notification.message, getTranslationData(notification.data)))}
                        </div>
                        {/* Time moved below */}
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-[10px] text-muted-foreground">
                            {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                          </span>
                          <div className="flex items-center gap-1">
                            {/* Only show check if unread */}
                            {!notification.is_read && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => { e.stopPropagation(); handleMarkAsRead(notification.id); }}
                                className="h-5 w-5 p-0 opacity-70 hover:opacity-100"
                                title={t('notifications.markAsRead')}
                              >
                                <Icons.check className="h-3 w-3 text-green-600" />
                              </Button>
                            )}
                            {/* Show delete only on hover */}
                            {hoveredId === notification.id && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => { e.stopPropagation(); handleDeleteNotification(notification.id); }}
                                className="h-5 w-5 p-0 text-muted-foreground hover:text-destructive"
                                title={t('notifications.delete')}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            )}
                            {/* Expand/collapse icon - removed onClick since parent handles it */}
                            <div className="h-5 w-5 flex items-center justify-center opacity-70">
                              {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Expanded content - full width */}
                    {isExpanded && (() => {
                      const dataObj = getTranslationData(notification.data);
                      return (
                        <div className="px-3 pb-2">
                          <div className="p-3 rounded-lg bg-gray-50/80 border border-gray-200 text-xs flex flex-col gap-2">
                            <div className="font-semibold text-sm break-words">{getNotificationText(notification.title, dataObj)}</div>
                            <div className="break-words whitespace-pre-line">{stripMarkdown(getNotificationText(notification.message, dataObj))}</div>
                                                      {dataObj.adminNotes && dataObj.adminNotes.trim() !== '' && (
                            <div className="mt-2 relative">
                              <div className="flex items-start gap-2 p-3 bg-blue-50 border-l-4 border-blue-400 rounded-r-md">
                                <Quote className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                                <div className="flex-1">
                                  <div className="text-xs font-semibold text-blue-800 mb-1">Admin notes:</div>
                                  <div className="text-xs text-gray-700">{dataObj.adminNotes}</div>
                                </div>
                                <Quote className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5 rotate-180" />
                              </div>
                            </div>
                          )}
                            {notification.link && (
                              <a
                                href={notification.link}
                                className="mt-1 inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium"
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  await handleMarkAsRead(notification.id);
                                }}
                              >
                                <ExternalLink className="h-3 w-3" /> {t('notifications.viewMore')}
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
        {/* Pagination controls */}
        <div className="flex items-center justify-between px-3 py-2 border-t bg-white">
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasPrev}
            onClick={() => goToPage(page - 1)}
          >
            {t('notifications.prev') || 'Prev'}
          </Button>
          <span className="text-xs text-muted-foreground">
            {t('notifications.page', { page, pageCount: totalPages }) || `Page ${page} of ${totalPages}`}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasNext}
            onClick={() => goToPage(page + 1)}
          >
            {t('notifications.next') || 'Next'}
          </Button>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="justify-center text-xs text-muted-foreground cursor-pointer py-2"
          onClick={() => {
            setIsOpen(false);
            window.location.href = '/dashboard/notifications';
          }}
        >
          {t('notifications.viewAllNotifications')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationsDropdown;