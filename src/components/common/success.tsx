// src/components/common/success.tsx
/**
 * Reusable Success Component
 * 
 * USAGE EXAMPLES:
 * 
 * // Basic success message
 * <Success 
 *   title="Order created successfully"
 *   message="Your order has been created and is being processed"
 * />
 * 
 * // Custom success with actions
 * <Success 
 *   variant="success"
 *   size="lg"
 *   title="Payment Successful"
 *   message="Your payment has been processed successfully"
 *   details="Transaction ID: TXN-123456\nAmount: $99.99"
 *   showAction={true}
 *   actionText="View Order"
 *   onAction={() => viewOrder()}
 * />
 * 
 * // Simple success without card wrapper
 * <Success 
 *   size="sm"
 *   title="Settings saved"
 *   message="Your changes have been saved"
 *   showCard={false}
 * />
 * 
 * // Success with custom actions
 * <Success 
 *   variant="success"
 *   title="Store connected successfully"
 *   message="Your store is now connected and ready to sync"
 *   customActions={
 *     <Button onClick={() => viewStore()}>
 *       View Store
 *     </Button>
 *   }
 * />
 * 
 * // Info success with loading state
 * <Success 
 *   variant="info"
 *   title="Processing complete"
 *   message="Your request has been processed successfully"
 *   isLoading={true}
 * />
 * 
 * // Custom success with custom icon
 * <Success 
 *   title="Custom Success"
 *   message="Operation completed successfully"
 *   icon={<CustomIcon className="h-6 w-6 text-green-500" />}
 * />
 */

import React from 'react';
import { CheckCircle, ExternalLink, ArrowRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons } from '@/components/icons';

interface SuccessProps {
  // Success content
  title?: string;
  message?: string;
  details?: string;
  
  // Visual variants
  variant?: 'default' | 'success' | 'info' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  
  // Actions
  showAction?: boolean;
  actionText?: string;
  showHome?: boolean;
  showContinue?: boolean;
  customActions?: React.ReactNode;
  
  // Event handlers
  onAction?: () => void;
  onHome?: () => void;
  onContinue?: () => void;
  
  // Styling
  className?: string;
  icon?: React.ReactNode;
  
  // Loading state
  isLoading?: boolean;
}

const Success: React.FC<SuccessProps> = ({
  title = "Success!",
  message = "Operation completed successfully.",
  details,
  variant = "default",
  size = "md",
  showAction = false,
  actionText = "Continue",
  showHome = false,
  showContinue = false,
  customActions,
  onAction,
  onHome,
  onContinue,
  className = "",
  icon,
  isLoading = false,
}) => {
  // Variant configurations
  const variants = {
    default: {
      icon: <Icons.checkCircle className="h-6 w-6 text-success" />,
      bgColor: "bg-success/5",
      borderColor: "border-success/10",
      textColor: "text-gray-600",
    },
    success: {
      icon: <Icons.checkCircle className="h-6 w-6 text-success" />,
      bgColor: "bg-success/5",
      borderColor: "border-success/20",
      textColor: "text-gray-600",
    },
    info: {
      icon: <Icons.checkCircle className="h-6 w-6 text-blue-500" />,
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      textColor: "text-blue-800",
    },
    warning: {
      icon: <CheckCircle className="h-6 w-6 text-yellow-500" />,
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      textColor: "text-yellow-800",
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
          
          {showAction && onAction && (
            <Button
              variant="outline"
              size={size === 'sm' ? 'sm' : 'default'}
              onClick={onAction}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <ExternalLink className="h-4 w-4" />
              )}
              {isLoading ? 'Loading...' : actionText}
            </Button>
          )}
          
          {showContinue && onContinue && (
            <Button
              variant="outline"
              size={size === 'sm' ? 'sm' : 'default'}
              onClick={onContinue}
              className="flex items-center gap-2"
            >
              <ArrowRight className="h-4 w-4" />
              Continue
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

export default Success;