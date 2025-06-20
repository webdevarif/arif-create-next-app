// src/components/common/empty-state.tsx
import React from 'react';
import { 
  Package, 
  Users, 
  ShoppingCart, 
  FileText, 
  Search, 
  Plus, 
  RefreshCw,
  Settings,
  Globe,
  BarChart3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface EmptyStateProps {
  // Content
  title?: string;
  description?: string;
  subtitle?: string;
  
  // Visual type
  type?: 'orders' | 'customers' | 'products' | 'stores' | 'search' | 'settings' | 'analytics' | 'custom';
  
  // Visual variants
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  
  // Actions
  showAction?: boolean;
  actionText?: string;
  actionIcon?: React.ReactNode;
  secondaryActionText?: string;
  secondaryActionIcon?: React.ReactNode;
  
  // Event handlers
  onAction?: () => void;
  onSecondaryAction?: () => void;
  
  // Custom content
  children?: React.ReactNode;
  customIcon?: React.ReactNode;
  customImage?: string;
  
  // Layout
  centered?: boolean;
  showCard?: boolean;
  
  // Styling
  className?: string;
  
  // Loading state
  isLoading?: boolean;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  subtitle,
  type = 'custom',
  variant = 'default',
  size = 'md',
  showAction = false,
  actionText = 'Get Started',
  actionIcon,
  secondaryActionText,
  secondaryActionIcon,
  onAction,
  onSecondaryAction,
  children,
  customIcon,
  customImage,
  centered = true,
  showCard = true,
  className = "",
  isLoading = false,
}) => {
  // Type configurations with default content
  const types = {
    orders: {
      icon: <ShoppingCart className="h-12 w-12 text-gray-400" />,
      defaultTitle: 'No orders yet',
      defaultDescription: 'When you create your first order, it will appear here.',
      defaultActionText: 'Create Order',
      defaultActionIcon: <Plus className="h-4 w-4" />,
    },
    customers: {
      icon: <Users className="h-12 w-12 text-gray-400" />,
      defaultTitle: 'No customers yet',
      defaultDescription: 'When you add your first customer, they will appear here.',
      defaultActionText: 'Add Customer',
      defaultActionIcon: <Plus className="h-4 w-4" />,
    },
    products: {
      icon: <Package className="h-12 w-12 text-gray-400" />,
      defaultTitle: 'No products yet',
      defaultDescription: 'When you add your first product, it will appear here.',
      defaultActionText: 'Add Product',
      defaultActionIcon: <Plus className="h-4 w-4" />,
    },
    stores: {
      icon: <Globe className="h-12 w-12 text-gray-400" />,
      defaultTitle: 'No stores connected',
      defaultDescription: 'Connect your first store to start managing orders.',
      defaultActionText: 'Connect Store',
      defaultActionIcon: <Plus className="h-4 w-4" />,
    },
    search: {
      icon: <Search className="h-12 w-12 text-gray-400" />,
      defaultTitle: 'No results found',
      defaultDescription: 'Try adjusting your search criteria or filters.',
      defaultActionText: 'Clear Filters',
      defaultActionIcon: <RefreshCw className="h-4 w-4" />,
    },
    settings: {
      icon: <Settings className="h-12 w-12 text-gray-400" />,
      defaultTitle: 'Settings not configured',
      defaultDescription: 'Configure your settings to get started.',
      defaultActionText: 'Configure Settings',
      defaultActionIcon: <Settings className="h-4 w-4" />,
    },
    analytics: {
      icon: <BarChart3 className="h-12 w-12 text-gray-400" />,
      defaultTitle: 'No data available',
      defaultDescription: 'Data will appear here once you start using the system.',
      defaultActionText: 'View Dashboard',
      defaultActionIcon: <BarChart3 className="h-4 w-4" />,
    },
    custom: {
      icon: <FileText className="h-12 w-12 text-gray-400" />,
      defaultTitle: 'No data available',
      defaultDescription: 'There is no data to display at the moment.',
      defaultActionText: 'Get Started',
      defaultActionIcon: <Plus className="h-4 w-4" />,
    },
  };

  // Variant configurations
  const variants = {
    default: {
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
      textColor: "text-gray-600",
      iconColor: "text-gray-400",
    },
    primary: {
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      textColor: "text-blue-600",
      iconColor: "text-blue-400",
    },
    secondary: {
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
      textColor: "text-gray-600",
      iconColor: "text-gray-400",
    },
    success: {
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      textColor: "text-green-600",
      iconColor: "text-green-400",
    },
    warning: {
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      textColor: "text-yellow-600",
      iconColor: "text-yellow-400",
    },
  };

  // Size configurations
  const sizes = {
    sm: {
      padding: "p-4",
      iconSize: "h-8 w-8",
      titleSize: "text-sm font-medium",
      descriptionSize: "text-xs",
      subtitleSize: "text-xs",
    },
    md: {
      padding: "p-6",
      iconSize: "h-12 w-12",
      titleSize: "text-base font-semibold",
      descriptionSize: "text-sm",
      subtitleSize: "text-sm",
    },
    lg: {
      padding: "p-8",
      iconSize: "h-16 w-16",
      titleSize: "text-lg font-semibold",
      descriptionSize: "text-base",
      subtitleSize: "text-base",
    },
  };

  const currentType = types[type];
  const currentVariant = variants[variant];
  const currentSize = sizes[size];

  // Use provided content or defaults
  const finalTitle = title || currentType.defaultTitle;
  const finalDescription = description || currentType.defaultDescription;
  const finalActionText = actionText || currentType.defaultActionText;
  const finalActionIcon = actionIcon || currentType.defaultActionIcon;

  // Main content
  const EmptyStateContent = () => (
    <div className={`flex flex-col items-center ${centered ? 'justify-center' : ''} space-y-4`}>
      {/* Icon or Image */}
      {customImage ? (
        <img 
          src={customImage} 
          alt="Empty state" 
          className={`${currentSize.iconSize} object-contain`}
        />
      ) : (
        customIcon || currentType.icon
      )}
      
      {/* Title */}
      <div className="text-center space-y-2">
        <h3 className={`${currentVariant.textColor} ${currentSize.titleSize}`}>
          {finalTitle}
        </h3>
        
        {finalDescription && (
          <p className={`${currentVariant.textColor} ${currentSize.descriptionSize} max-w-sm`}>
            {finalDescription}
          </p>
        )}
        
        {subtitle && (
          <p className={`${currentVariant.textColor} ${currentSize.subtitleSize} opacity-75`}>
            {subtitle}
          </p>
        )}
      </div>
      
      {/* Custom children */}
      {children}
      
      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-2">
        {showAction && onAction && (
          <Button
            onClick={onAction}
            disabled={isLoading}
            className="flex items-center gap-2"
            size={size === 'sm' ? 'sm' : 'default'}
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              finalActionIcon
            )}
            {isLoading ? 'Loading...' : finalActionText}
          </Button>
        )}
        
        {secondaryActionText && onSecondaryAction && (
          <Button
            variant="outline"
            onClick={onSecondaryAction}
            className="flex items-center gap-2"
            size={size === 'sm' ? 'sm' : 'default'}
          >
            {secondaryActionIcon}
            {secondaryActionText}
          </Button>
        )}
      </div>
    </div>
  );

  // Container wrapper
  const Container = ({ children }: { children: React.ReactNode }) => {
    if (showCard) {
      return (
        <Card className={`${currentVariant.bgColor} ${currentVariant.borderColor} border ${className}`}>
          <CardContent className={`${currentSize.padding} ${centered ? 'flex items-center justify-center' : ''}`}>
            {children}
          </CardContent>
        </Card>
      );
    }

    return (
      <div className={`${currentVariant.bgColor} ${currentSize.padding} ${centered ? 'flex items-center justify-center' : ''} ${className}`}>
        {children}
      </div>
    );
  };

  return (
    <Container>
      <EmptyStateContent />
    </Container>
  );
};

export default EmptyState;