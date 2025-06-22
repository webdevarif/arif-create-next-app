// src/components/common/error.tsx
/**
 * Reusable Error Component
 * 
 * USAGE EXAMPLES:
 * 
 * // Basic error with retry
 * <Error 
 *   title="Failed to load orders"
 *   message="Please check your connection and try again"
 *   onRetry={() => refetchOrders()}
 * />
 * 
 * // Custom error with multiple actions
 * <Error 
 *   variant="danger"
 *   size="lg"
 *   title="Payment Failed"
 *   message="Your payment could not be processed"
 *   details="Error code: PAY-001\nReason: Insufficient funds"
 *   showRetry={true}
 *   showBack={true}
 *   onRetry={() => retryPayment()}
 *   onBack={() => router.back()}
 * />
 * 
 * // Simple error without card wrapper
 * <Error 
 *   size="sm"
 *   title="Connection lost"
 *   message="Please reconnect to continue"
 *   showCard={false}
 *   onRetry={() => reconnect()}
 * />
 * 
 * // Warning error with custom actions
 * <Error 
 *   variant="warning"
 *   title="Data sync in progress"
 *   message="Some data may be outdated"
 *   customActions={
 *     <Button onClick={() => forceSync()}>
 *       Force Sync
 *     </Button>
 *   }
 * />
 * 
 * // Info error with loading state
 * <Error 
 *   variant="info"
 *   title="Processing request"
 *   message="Please wait while we process your request"
 *   isRetrying={true}
 *   onRetry={() => processRequest()}
 * />
 * 
 * // Custom error with custom icon
 * <Error 
 *   title="Custom Error"
 *   message="Something went wrong"
 *   icon={<CustomIcon className="h-6 w-6 text-red-500" />}
 *   onRetry={() => handleRetry()}
 * />
 */

import React from 'react';
import { AlertTriangle, RefreshCw, Home, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ErrorProps {
  // Error content
  title?: string;
  message?: string;
  details?: string;
  
  // Visual variants
  variant?: 'default' | 'danger' | 'warning' | 'info';
  size?: 'sm' | 'md' | 'lg';
  
  // Actions
  showRetry?: boolean;
  showHome?: boolean;
  showBack?: boolean;
  customActions?: React.ReactNode;
  
  // Event handlers
  onRetry?: () => void;
  onHome?: () => void;
  onBack?: () => void;
  
  // Styling
  className?: string;
  icon?: React.ReactNode;
  
  // Loading state
  isRetrying?: boolean;
}

const Error: React.FC<ErrorProps> = ({
  title = "Something went wrong",
  message = "An unexpected error occurred. Please try again.",
  details,
  variant = "default",
  size = "md",
  showRetry = true,
  showHome = false,
  showBack = false,
  customActions,
  onRetry,
  onHome,
  onBack,
  className = "",
  icon,
  isRetrying = false,
}) => {
  // Variant configurations
  const variants = {
    default: {
      icon: <AlertTriangle className="h-6 w-6 text-red-500" />,
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      textColor: "text-red-800",
    },
    danger: {
      icon: <AlertTriangle className="h-6 w-6 text-red-600" />,
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      textColor: "text-red-800",
    },
    warning: {
      icon: <AlertTriangle className="h-6 w-6 text-yellow-500" />,
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      textColor: "text-yellow-800",
    },
    info: {
      icon: <AlertTriangle className="h-6 w-6 text-blue-500" />,
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      textColor: "text-blue-800",
    },
  };

  // Size configurations
  const sizes = {
    sm: {
      padding: "p-3",
      iconSize: "h-4 w-4",
      titleSize: "text-sm font-medium",
      messageSize: "text-xs",
    },
    md: {
      padding: "p-4",
      iconSize: "h-6 w-6",
      titleSize: "text-base font-semibold",
      messageSize: "text-sm",
    },
    lg: {
      padding: "p-6",
      iconSize: "h-8 w-8",
      titleSize: "text-lg font-semibold",
      messageSize: "text-base",
    },
  };

  const currentVariant = variants[variant];
  const currentSize = sizes[size];

  return (
    <Card className={`${currentVariant.bgColor} ${currentVariant.borderColor} border ${className}`}>
      <CardHeader className={`${currentSize.padding} pb-3`}>
        <div className="flex items-center gap-3">
          {icon || currentVariant.icon}
          <CardTitle className={`${currentVariant.textColor} ${currentSize.titleSize}`}>
            {title}
          </CardTitle>
        </div>
      </CardHeader>
      
      <CardContent className={`${currentSize.padding} pt-0`}>
        <p className={`${currentVariant.textColor} ${currentSize.messageSize} mb-4`}>
          {message}
        </p>
        
        {details && (
          <details className="mb-4">
            <summary className={`${currentVariant.textColor} ${currentSize.messageSize} cursor-pointer hover:underline`}>
              Show details
            </summary>
            <pre className={`${currentVariant.textColor} ${currentSize.messageSize} mt-2 p-2 bg-white/50 rounded text-xs overflow-auto`}>
              {details}
            </pre>
          </details>
        )}
        
        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          {customActions}
          
          {showRetry && onRetry && (
            <Button
              variant="outline"
              size={size === 'sm' ? 'sm' : 'default'}
              onClick={onRetry}
              disabled={isRetrying}
              className="flex items-center gap-2"
            >
              {isRetrying ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {isRetrying ? 'Retrying...' : 'Try Again'}
            </Button>
          )}
          
          {showBack && onBack && (
            <Button
              variant="outline"
              size={size === 'sm' ? 'sm' : 'default'}
              onClick={onBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </Button>
          )}
          
          {showHome && onHome && (
            <Button
              variant="outline"
              size={size === 'sm' ? 'sm' : 'default'}
              onClick={onHome}
              className="flex items-center gap-2"
            >
              <Home className="h-4 w-4" />
              Go Home
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default Error;