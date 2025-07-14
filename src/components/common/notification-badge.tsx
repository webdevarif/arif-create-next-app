'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Bell } from 'lucide-react';
import { cn } from '@/app/[locale]/lib/utils';

interface NotificationBadgeProps {
  count: number;
  className?: string;
  showIcon?: boolean;
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export function NotificationBadge({
  count,
  className,
  showIcon = true,
  variant = 'destructive',
  size = 'sm'
}: NotificationBadgeProps) {
  if (count === 0) return null;

  const sizeClasses = {
    sm: 'h-5 w-5 text-xs',
    md: 'h-6 w-6 text-sm',
    lg: 'h-8 w-8 text-base'
  };

  return (
    <Badge
      variant={variant}
      className={cn(
        'relative flex items-center justify-center',
        sizeClasses[size],
        className
      )}
    >
      {showIcon && <Bell className="h-3 w-3 mr-1" />}
      {count > 99 ? '99+' : count}
    </Badge>
  );
}

interface NotificationDotProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function NotificationDot({ className, size = 'sm' }: NotificationDotProps) {
  const sizeClasses = {
    sm: 'h-2 w-2',
    md: 'h-3 w-3',
    lg: 'h-4 w-4'
  };

  return (
    <div
      className={cn(
        'bg-red-500 rounded-full animate-pulse',
        sizeClasses[size],
        className
      )}
    />
  );
} 