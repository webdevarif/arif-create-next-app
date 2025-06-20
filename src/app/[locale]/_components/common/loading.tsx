// src/components/common/loading.tsx
/**
 * Reusable Loading Component
 * 
 * USAGE EXAMPLES:
 * 
 * // Basic loading with spinner
 * <Loading 
 *   title="Loading orders..."
 *   message="Please wait while we fetch your data"
 * />
 * 
 * // Skeleton loading for content
 * <Loading 
 *   type="skeleton"
 *   skeletonRows={5}
 *   skeletonHeight="h-4"
 * />
 * 
 * // Progress loading with percentage
 * <Loading 
 *   type="progress"
 *   title="Uploading files..."
 *   progress={65}
 *   message="3 of 5 files uploaded"
 * />
 * 
 * // Full screen loading overlay
 * <Loading 
 *   fullScreen={true}
 *   title="Processing order..."
 *   message="This may take a few moments"
 *   variant="primary"
 * />
 * 
 * // Dots loading animation
 * <Loading 
 *   type="dots"
 *   title="Connecting to server..."
 *   variant="success"
 * />
 * 
 * // Custom loading without card
 * <Loading 
 *   type="custom"
 *   customIcon={<YourCustomIcon />}
 *   title="Custom loading..."
 *   showCard={false}
 * />
 * 
 * // Small loading for buttons
 * <Loading 
 *   size="sm"
 *   title="Saving..."
 *   showCard={false}
 * />
 * 
 * // Large loading with custom content
 * <Loading 
 *   size="lg"
 *   title="Initializing application..."
 *   message="Setting up your workspace"
 *   children={
 *     <div className="mt-4 text-sm text-gray-500">
 *       Loading modules... 75%
 *     </div>
 *   }
 * />
 * 
 * // Warning loading state
 * <Loading 
 *   variant="warning"
 *   title="Syncing data..."
 *   message="This may take longer than usual"
 * />
 */


import React from 'react';
import { Loader2, RefreshCw, Clock, Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface LoadingProps {
  // Loading type
  type?: 'spinner' | 'skeleton' | 'dots' | 'progress' | 'custom';
  
  // Content
  title?: string;
  message?: string;
  progress?: number; // 0-100 for progress type
  
  // Visual variants
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  
  // Layout
  fullScreen?: boolean;
  centered?: boolean;
  showCard?: boolean;
  
  // Custom content
  children?: React.ReactNode;
  customIcon?: React.ReactNode;
  
  // Styling
  className?: string;
  
  // Skeleton specific
  skeletonRows?: number;
  skeletonHeight?: string;
}

const Loading: React.FC<LoadingProps> = ({
  type = 'spinner',
  title = 'Loading...',
  message,
  progress,
  variant = 'default',
  size = 'md',
  fullScreen = false,
  centered = true,
  showCard = true,
  children,
  customIcon,
  className = "",
  skeletonRows = 3,
  skeletonHeight = "h-4",
}) => {
  // Variant configurations
  const variants = {
    default: {
      color: "text-gray-600",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
    },
    primary: {
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
    },
    secondary: {
      color: "text-gray-600",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
    },
    success: {
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
    },
    warning: {
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
    },
  };

  // Size configurations
  const sizes = {
    sm: {
      iconSize: "h-4 w-4",
      titleSize: "text-sm",
      messageSize: "text-xs",
      padding: "p-3",
    },
    md: {
      iconSize: "h-6 w-6",
      titleSize: "text-base",
      messageSize: "text-sm",
      padding: "p-4",
    },
    lg: {
      iconSize: "h-8 w-8",
      titleSize: "text-lg",
      messageSize: "text-base",
      padding: "p-6",
    },
    xl: {
      iconSize: "h-12 w-12",
      titleSize: "text-xl",
      messageSize: "text-lg",
      padding: "p-8",
    },
  };

  const currentVariant = variants[variant];
  const currentSize = sizes[size];

  // Loading icons based on type
  const getLoadingIcon = () => {
    if (customIcon) return customIcon;
    
    switch (type) {
      case 'spinner':
        return <Loader2 className={`${currentSize.iconSize} animate-spin ${currentVariant.color}`} />;
      case 'dots':
        return <div className="flex space-x-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`w-2 h-2 bg-current rounded-full animate-pulse ${currentVariant.color}`}
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>;
      case 'progress':
        return <Download className={`${currentSize.iconSize} ${currentVariant.color}`} />;
      default:
        return <Loader2 className={`${currentSize.iconSize} animate-spin ${currentVariant.color}`} />;
    }
  };

  // Skeleton component
  const SkeletonLoader = () => (
    <div className="space-y-3">
      {Array.from({ length: skeletonRows }).map((_, index) => (
        <Skeleton 
          key={index} 
          className={`${skeletonHeight} w-full`}
          style={{ 
            width: index === 0 ? '100%' : 
                   index === 1 ? '80%' : 
                   index === 2 ? '60%' : '40%' 
          }}
        />
      ))}
    </div>
  );

  // Progress bar component
  const ProgressBar = () => (
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div 
        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
        style={{ width: `${progress || 0}%` }}
      />
    </div>
  );

  // Main loading content
  const LoadingContent = () => {
    if (type === 'skeleton') {
      return <SkeletonLoader />;
    }

    return (
      <div className={`flex flex-col items-center ${centered ? 'justify-center' : ''} space-y-3`}>
        {getLoadingIcon()}
        
        {title && (
          <h3 className={`font-medium ${currentVariant.color} ${currentSize.titleSize}`}>
            {title}
          </h3>
        )}
        
        {message && (
          <p className={`text-center ${currentVariant.color} ${currentSize.messageSize}`}>
            {message}
          </p>
        )}
        
        {type === 'progress' && progress !== undefined && (
          <div className="w-full max-w-xs">
            <ProgressBar />
            <p className={`text-center mt-2 ${currentVariant.color} ${currentSize.messageSize}`}>
              {Math.round(progress)}%
            </p>
          </div>
        )}
        
        {children}
      </div>
    );
  };

  // Container wrapper
  const Container = ({ children }: { children: React.ReactNode }) => {
    if (fullScreen) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
          {children}
        </div>
      );
    }

    if (showCard) {
      return (
        <Card className={`${currentVariant.bgColor} ${currentVariant.borderColor} border ${className}`}>
          <CardContent className={`${currentSize.padding} ${centered ? 'flex items-center justify-center' : ''}`}>
            {children}
          </CardContent>
        </Card>
      );
    }

    return <div className={className}>{children}</div>;
  };

  return (
    <Container>
      <LoadingContent />
    </Container>
  );
};

export default Loading;