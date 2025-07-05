import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

// ===== BASE CUSTOMIZABLE SKELETON COMPONENTS =====

interface SkeletonRowProps {
  columns?: number;
  heights?: string[];
  widths?: string[];
  className?: string;
  gap?: string;
}

/**
 * Customizable skeleton row - create any row layout
 */
export const SkeletonRow = ({ 
  columns = 2, 
  heights = ['h-4'], 
  widths = ['w-24', 'w-20'], 
  className = '',
  gap = 'gap-4'
}: SkeletonRowProps) => (
  <div className={`flex items-center justify-between ${gap} ${className}`}>
    {Array.from({ length: columns }).map((_, i) => (
      <Skeleton 
        key={i} 
        className={`${heights[i] || heights[0]} ${widths[i] || widths[0]}`} 
      />
    ))}
  </div>
);

interface SkeletonGridProps {
  rows?: number;
  columns?: number;
  itemHeight?: string;
  itemWidth?: string;
  className?: string;
  gap?: string;
}

/**
 * Customizable skeleton grid - create any grid layout
 */
export const SkeletonGrid = ({ 
  rows = 3, 
  columns = 3, 
  itemHeight = 'h-20', 
  itemWidth = 'w-full',
  className = '',
  gap = 'gap-4'
}: SkeletonGridProps) => (
  <div className={`grid grid-cols-${columns} ${gap} ${className}`}>
    {Array.from({ length: rows * columns }).map((_, i) => (
      <Skeleton key={i} className={`${itemHeight} ${itemWidth}`} />
    ))}
  </div>
);

interface SkeletonListProps {
  items?: number;
  itemStructure?: Array<{
    type: 'circle' | 'rectangle' | 'text';
    size?: string;
    width?: string;
    height?: string;
  }>;
  className?: string;
  itemClassName?: string;
  gap?: string;
}

/**
 * Customizable skeleton list - create any list structure
 */
export const SkeletonList = ({ 
  items = 5, 
  itemStructure = [
    { type: 'circle', size: 'w-10 h-10' },
    { type: 'text', width: 'w-32', height: 'h-4' },
    { type: 'text', width: 'w-20', height: 'h-3' }
  ],
  className = '',
  itemClassName = '',
  gap = 'gap-3'
}: SkeletonListProps) => (
  <div className={`space-y-4 ${className}`}>
    {Array.from({ length: items }).map((_, i) => (
      <div key={i} className={`flex items-center ${gap} ${itemClassName}`}>
        {itemStructure.map((item, j) => (
          <Skeleton 
            key={j} 
            className={`${
              item.type === 'circle' 
                ? `rounded-full ${item.size || 'w-8 h-8'}` 
                : item.type === 'rectangle'
                ? `rounded ${item.width || 'w-20'} ${item.height || 'h-16'}`
                : `${item.width || 'w-24'} ${item.height || 'h-4'}`
            }`} 
          />
        ))}
      </div>
    ))}
  </div>
);

interface SkeletonCardProps {
  hasImage?: boolean;
  imageHeight?: string;
  textLines?: number;
  hasButton?: boolean;
  className?: string;
}

/**
 * Customizable skeleton card
 */
export const SkeletonCard = ({ 
  hasImage = true, 
  imageHeight = 'h-32', 
  textLines = 3, 
  hasButton = true,
  className = ''
}: SkeletonCardProps) => (
  <div className={`p-4 border rounded-lg space-y-3 ${className}`}>
    {hasImage && <Skeleton className={`w-full ${imageHeight} rounded`} />}
    <div className="space-y-2">
      {Array.from({ length: textLines }).map((_, i) => (
        <Skeleton 
          key={i} 
          className={`h-4 ${i === textLines - 1 ? 'w-3/4' : 'w-full'}`} 
        />
      ))}
    </div>
    {hasButton && <Skeleton className="h-8 w-20 rounded" />}
  </div>
);

interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  hasHeader?: boolean;
  columnWidths?: string[];
  className?: string;
}

/**
 * Customizable skeleton table
 */
export const SkeletonTable = ({ 
  rows = 5, 
  columns = 4, 
  hasHeader = true,
  columnWidths = [],
  className = ''
}: SkeletonTableProps) => (
  <div className={`border rounded-lg overflow-hidden ${className}`}>
    {hasHeader && (
      <div className="flex items-center gap-4 p-4 border-b bg-gray-50">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton 
            key={i} 
            className={`h-4 ${columnWidths[i] || 'w-20'}`} 
          />
        ))}
      </div>
    )}
    <div className="divide-y">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4">
          {Array.from({ length: columns }).map((_, j) => (
            <Skeleton 
              key={j} 
              className={`h-4 ${columnWidths[j] || 'w-20'}`} 
            />
          ))}
        </div>
      ))}
    </div>
  </div>
);

interface SkeletonFormProps {
  fields?: Array<{
    type: 'input' | 'textarea' | 'select' | 'checkbox' | 'radio';
    label?: boolean;
    width?: string;
    height?: string;
  }>;
  hasSubmitButton?: boolean;
  className?: string;
}

/**
 * Customizable skeleton form
 */
export const SkeletonForm = ({ 
  fields = [
    { type: 'input', label: true },
    { type: 'textarea', label: true, height: 'h-20' },
    { type: 'select', label: true }
  ],
  hasSubmitButton = true,
  className = ''
}: SkeletonFormProps) => (
  <div className={`space-y-4 ${className}`}>
    {fields.map((field, i) => (
      <div key={i} className="space-y-2">
        {field.label && <Skeleton className="h-4 w-20" />}
        <Skeleton 
          className={`${field.width || 'w-full'} ${
            field.type === 'textarea' ? field.height || 'h-20' :
            field.type === 'checkbox' || field.type === 'radio' ? 'h-4 w-4' :
            'h-10'
          } ${field.type === 'checkbox' || field.type === 'radio' ? 'rounded-sm' : 'rounded'}`} 
        />
      </div>
    ))}
    {hasSubmitButton && (
      <div className="flex justify-end">
        <Skeleton className="h-10 w-24 rounded" />
      </div>
    )}
  </div>
);

// ===== LAYOUT SKELETON COMPONENTS =====

interface SkeletonPageProps {
  hasHeader?: boolean;
  hasSidebar?: boolean;
  contentBlocks?: number;
  className?: string;
}

/**
 * Full page skeleton layout
 */
export const SkeletonPage = ({ 
  hasHeader = true, 
  hasSidebar = false, 
  contentBlocks = 3,
  className = ''
}: SkeletonPageProps) => (
  <div className={`min-h-screen ${className}`}>
    {hasHeader && (
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-8 w-24" />
          </div>
        </div>
      </div>
    )}
    <div className={`flex ${hasSidebar ? 'gap-6' : ''} p-6`}>
      {hasSidebar && (
        <div className="w-64 space-y-4">
          <Skeleton className="h-6 w-20" />
          <SkeletonList items={5} itemStructure={[
            { type: 'text', width: 'w-full', height: 'h-8' }
          ]} />
        </div>
      )}
      <div className="flex-1 space-y-6">
        {Array.from({ length: contentBlocks }).map((_, i) => (
          <div key={i} className="space-y-4">
            <Skeleton className="h-6 w-40" />
            <SkeletonCard />
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ===== PREDEFINED SKELETON TEMPLATES =====

/**
 * Skeleton for tracking details sheet
 */
export const TrackingDetailsSkeleton = () => (
  <div className="space-y-6">
    {/* Order Summary Skeleton */}
    <div className="space-y-4">
      <SkeletonRow columns={2} widths={['w-8', 'w-32']} heights={['h-8', 'h-6']} />
      <SkeletonList 
        items={6} 
        itemStructure={[
          { type: 'text', width: 'w-24', height: 'h-4' },
          { type: 'text', width: 'w-20', height: 'h-4' }
        ]}
        itemClassName="justify-between py-2 border-b border-gray-50"
      />
    </div>

    {/* Delivery Address Skeleton */}
    <div className="space-y-4">
      <SkeletonRow columns={2} widths={['w-8', 'w-32']} heights={['h-8', 'h-6']} />
      <div className="p-4 rounded-lg border-l-4 border-gray-200">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4 mt-2" />
      </div>
    </div>

    {/* Timeline Skeleton */}
    <div className="space-y-4">
      <SkeletonRow columns={2} widths={['w-8', 'w-32']} heights={['h-8', 'h-6']} />
      <SkeletonList 
        items={4} 
        itemStructure={[
          { type: 'circle', size: 'w-4 h-4' },
          { type: 'text', width: 'w-3/4', height: 'h-4' }
        ]}
        itemClassName="items-start pb-6"
        className="space-y-0"
      />
    </div>
  </div>
);

/**
 * Skeleton for order table rows
 */
export const OrderTableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <SkeletonTable 
    rows={rows} 
    columns={5} 
    columnWidths={['w-16', 'w-32', 'w-24', 'w-20', 'w-16']}
  />
);

/**
 * Skeleton for customer info
 */
export const CustomerInfoSkeleton = () => (
  <SkeletonCard 
    hasImage={false} 
    textLines={4} 
    hasButton={false}
    className="border-none p-0"
  />
);

/**
 * Skeleton for form fields
 */
export const FormFieldSkeleton = ({ fields = 3 }: { fields?: number }) => (
  <SkeletonForm 
    fields={Array.from({ length: fields }, () => ({ type: 'input' as const, label: true }))}
    hasSubmitButton={false}
  />
);

/**
 * Skeleton for data cards
 */
export const DataCardSkeleton = ({ cards = 3 }: { cards?: number }) => (
  <SkeletonGrid 
    rows={1} 
    columns={cards} 
    itemHeight="h-32"
    className="grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
  />
);

/**
 * Skeleton for dashboard stats
 */
export const DashboardStatsSkeleton = ({ stats = 4 }: { stats?: number }) => (
  <SkeletonGrid 
    rows={1} 
    columns={stats} 
    itemHeight="h-24"
    className="grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
  />
);

// ===== UTILITY FUNCTIONS =====

/**
 * Create custom skeleton with builder pattern
 */
export const createSkeleton = () => {
  return {
    row: (config: SkeletonRowProps) => <SkeletonRow {...config} />,
    grid: (config: SkeletonGridProps) => <SkeletonGrid {...config} />,
    list: (config: SkeletonListProps) => <SkeletonList {...config} />,
    card: (config: SkeletonCardProps) => <SkeletonCard {...config} />,
    table: (config: SkeletonTableProps) => <SkeletonTable {...config} />,
    form: (config: SkeletonFormProps) => <SkeletonForm {...config} />,
    page: (config: SkeletonPageProps) => <SkeletonPage {...config} />
  };
};

/**
 * Quick skeleton generator for common patterns
 */
export const QuickSkeleton = {
  // Text patterns
  heading: (size: 'sm' | 'md' | 'lg' = 'md') => (
    <Skeleton className={`${size === 'sm' ? 'h-5 w-24' : size === 'lg' ? 'h-8 w-48' : 'h-6 w-32'}`} />
  ),
  
  paragraph: (lines = 3) => (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={`h-4 ${i === lines - 1 ? 'w-3/4' : 'w-full'}`} />
      ))}
    </div>
  ),

  // UI elements
  button: (size: 'sm' | 'md' | 'lg' = 'md') => (
    <Skeleton className={`rounded ${
      size === 'sm' ? 'h-8 w-16' : 
      size === 'lg' ? 'h-12 w-32' : 
      'h-10 w-24'
    }`} />
  ),

  avatar: (size: 'sm' | 'md' | 'lg' = 'md') => (
    <Skeleton className={`rounded-full ${
      size === 'sm' ? 'w-8 h-8' : 
      size === 'lg' ? 'w-16 h-16' : 
      'w-12 h-12'
    }`} />
  ),

  badge: () => <Skeleton className="h-5 w-16 rounded-full" />,
  
  input: () => <Skeleton className="h-10 w-full rounded" />,
  
  // Layout helpers
  spacer: (height = 'h-4') => <div className={height} />,
  
  divider: () => <Skeleton className="h-px w-full" />
}; 