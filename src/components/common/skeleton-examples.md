# Customizable Skeleton System

A comprehensive, flexible skeleton loading system that can be customized for any use case in your application.

## 🚀 Quick Start

```tsx
import { 
  SkeletonRow, 
  SkeletonGrid, 
  SkeletonList, 
  SkeletonCard,
  QuickSkeleton,
  createSkeleton 
} from '@/components/common/skeleton';

// Simple usage
<SkeletonRow columns={3} />
<QuickSkeleton.heading('lg') />
```

## 📦 Base Components

### SkeletonRow
Create flexible row layouts with customizable columns:

```tsx
// Basic row with 2 columns
<SkeletonRow />

// Custom row with specific widths and heights
<SkeletonRow 
  columns={4}
  widths={['w-8', 'w-32', 'w-20', 'w-16']}
  heights={['h-8', 'h-4', 'h-4', 'h-6']}
  gap="gap-6"
/>

// Header with icon and title
<SkeletonRow 
  columns={2} 
  widths={['w-8', 'w-40']} 
  heights={['h-8', 'h-6']}
  className="pb-2 border-b"
/>
```

### SkeletonGrid
Create grid layouts for cards, images, or any grid content:

```tsx
// Basic 3x3 grid
<SkeletonGrid />

// Custom product grid
<SkeletonGrid 
  rows={2} 
  columns={4} 
  itemHeight="h-48"
  className="grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
/>

// Dashboard stats
<SkeletonGrid 
  rows={1} 
  columns={4} 
  itemHeight="h-24"
  gap="gap-6"
/>
```

### SkeletonList
Create complex list structures with mixed content types:

```tsx
// User list with avatar and text
<SkeletonList 
  items={5}
  itemStructure={[
    { type: 'circle', size: 'w-12 h-12' },
    { type: 'text', width: 'w-32', height: 'h-4' },
    { type: 'text', width: 'w-20', height: 'h-3' }
  ]}
/>

// Navigation menu
<SkeletonList 
  items={6}
  itemStructure={[
    { type: 'rectangle', width: 'w-6', height: 'h-6' },
    { type: 'text', width: 'w-24', height: 'h-4' }
  ]}
  gap="gap-3"
/>

// Comment thread
<SkeletonList 
  items={3}
  itemStructure={[
    { type: 'circle', size: 'w-8 h-8' },
    { type: 'text', width: 'w-full', height: 'h-16' }
  ]}
  itemClassName="items-start"
/>
```

### SkeletonCard
Create card layouts with optional images, text, and buttons:

```tsx
// Basic card
<SkeletonCard />

// Product card without button
<SkeletonCard 
  imageHeight="h-48"
  textLines={2}
  hasButton={false}
/>

// Article card
<SkeletonCard 
  hasImage={false}
  textLines={4}
  hasButton={true}
  className="max-w-md"
/>
```

### SkeletonTable
Create table layouts with headers and custom column widths:

```tsx
// Basic table
<SkeletonTable />

// Custom order table
<SkeletonTable 
  rows={10}
  columns={6}
  columnWidths={['w-16', 'w-32', 'w-24', 'w-20', 'w-16', 'w-12']}
  hasHeader={true}
/>

// Simple list table (no header)
<SkeletonTable 
  rows={5}
  columns={3}
  hasHeader={false}
  className="border-none"
/>
```

### SkeletonForm
Create form layouts with different field types:

```tsx
// Basic form
<SkeletonForm />

// Custom registration form
<SkeletonForm 
  fields={[
    { type: 'input', label: true, width: 'w-full' },
    { type: 'input', label: true, width: 'w-full' },
    { type: 'textarea', label: true, height: 'h-24' },
    { type: 'select', label: true },
    { type: 'checkbox', label: false }
  ]}
  hasSubmitButton={true}
/>
```

## 🎨 Layout Components

### SkeletonPage
Create full page layouts:

```tsx
// Dashboard layout
<SkeletonPage 
  hasHeader={true}
  hasSidebar={true}
  contentBlocks={4}
/>

// Simple page
<SkeletonPage 
  hasHeader={true}
  hasSidebar={false}
  contentBlocks={2}
/>
```

## ⚡ Quick Skeleton Utilities

For common UI elements, use the QuickSkeleton utilities:

```tsx
// Text elements
<QuickSkeleton.heading('lg') />
<QuickSkeleton.paragraph(4) />

// UI elements
<QuickSkeleton.button('lg') />
<QuickSkeleton.avatar('md') />
<QuickSkeleton.badge() />
<QuickSkeleton.input() />

// Layout helpers
<QuickSkeleton.spacer('h-8') />
<QuickSkeleton.divider() />
```

## 🏗️ Builder Pattern

Use the builder pattern for complex compositions:

```tsx
const skeleton = createSkeleton();

// Compose complex layouts
<div className="space-y-6">
  {skeleton.row({ columns: 2, widths: ['w-8', 'w-40'] })}
  {skeleton.grid({ rows: 2, columns: 3, itemHeight: 'h-32' })}
  {skeleton.form({ fields: [{ type: 'input', label: true }] })}
</div>
```

## 📱 Real-World Examples

### E-commerce Product Page
```tsx
<div className="max-w-4xl mx-auto p-6">
  {/* Breadcrumb */}
  <SkeletonRow columns={4} widths={['w-16', 'w-20', 'w-24', 'w-32']} heights={['h-4']} />
  
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
    {/* Product Images */}
    <div className="space-y-4">
      <Skeleton className="w-full h-96 rounded-lg" />
      <SkeletonRow columns={4} heights={['h-20']} />
    </div>
    
    {/* Product Info */}
    <div className="space-y-6">
      <QuickSkeleton.heading('lg') />
      <QuickSkeleton.paragraph(3) />
      <SkeletonRow columns={2} widths={['w-24', 'w-32']} />
      <QuickSkeleton.button('lg') />
    </div>
  </div>
  
  {/* Related Products */}
  <div className="mt-12">
    <QuickSkeleton.heading('md') />
    <SkeletonGrid rows={1} columns={4} itemHeight="h-64" className="mt-6" />
  </div>
</div>
```

### Social Media Feed
```tsx
<div className="max-w-2xl mx-auto space-y-6">
  {Array.from({ length: 5 }).map((_, i) => (
    <div key={i} className="border rounded-lg p-6 space-y-4">
      {/* User info */}
      <SkeletonRow columns={2} widths={['w-12', 'w-32']} heights={['h-12', 'h-4']} />
      
      {/* Post content */}
      <QuickSkeleton.paragraph(2) />
      
      {/* Post image */}
      <Skeleton className="w-full h-64 rounded-lg" />
      
      {/* Actions */}
      <SkeletonRow columns={3} widths={['w-16', 'w-16', 'w-16']} />
    </div>
  ))}
</div>
```

### Dashboard Analytics
```tsx
<div className="p-6 space-y-8">
  {/* Header */}
  <SkeletonRow columns={2} widths={['w-48', 'w-32']} heights={['h-8', 'h-10']} />
  
  {/* Stats Cards */}
  <DashboardStatsSkeleton stats={4} />
  
  {/* Charts */}
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <SkeletonCard hasImage={false} textLines={1} hasButton={false} className="h-64" />
    <SkeletonCard hasImage={false} textLines={1} hasButton={false} className="h-64" />
  </div>
  
  {/* Data Table */}
  <div className="space-y-4">
    <QuickSkeleton.heading('md') />
    <OrderTableSkeleton rows={8} />
  </div>
</div>
```

## 🎯 Best Practices

1. **Match Content Structure**: Make skeletons match your actual content layout
2. **Consistent Sizing**: Use consistent heights and widths that match real content
3. **Progressive Loading**: Show skeletons for the most important content first
4. **Responsive Design**: Use responsive classes for different screen sizes
5. **Performance**: Reuse skeleton components instead of creating new ones

## 🔧 Customization Tips

- Use Tailwind classes for all sizing and spacing
- Combine multiple skeleton components for complex layouts
- Add custom classes for specific styling needs
- Use the `className` prop to override default styles
- Create your own preset configurations for common patterns

This system gives you complete flexibility to create any skeleton layout you need, from simple loading states to complex page layouts! 