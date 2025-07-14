import React from 'react';
import { cn } from '@/app/[locale]/lib/utils';

// Heading level types
type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

// Size variants
type HeadingSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl' | '8xl' | '9xl';

// Text element types
type TextElement = 'p' | 'span' | 'div' | 'label' | 'small' | 'strong' | 'em' | 'code' | 'pre' | 'blockquote';

// Text size variants
type TextSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';

// Heading props interface
interface HeadingProps {
  // Content
  children: React.ReactNode;
  
  // Element and level
  as?: HeadingLevel;
  level?: HeadingLevel;
  
  // Styling
  size?: HeadingSize;
  
  // Additional styling
  className?: string;
  style?: React.CSSProperties;
  
  // Interactive
  onClick?: () => void;
  
  // Accessibility
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  
  // Data attributes
  'data-testid'?: string;
  'data-cy'?: string;
}

// Text props interface
interface TextProps {
  // Content
  children: React.ReactNode;
  
  // Element
  as?: TextElement;
  
  // Styling
  size?: TextSize;
  
  // Additional styling
  className?: string;
  style?: React.CSSProperties;
  
  // Interactive
  onClick?: () => void;
  
  // Accessibility
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  
  // Data attributes
  'data-testid'?: string;
  'data-cy'?: string;
}

// Size to class mapping with responsive font sizes
const sizeClasses: Record<HeadingSize, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-lg sm:text-xl md:text-2xl',
  '3xl': 'text-xl sm:text-2xl md:text-3xl lg:text-3xl',
  '4xl': 'text-2xl sm:text-3xl md:text-4xl lg:text-4xl',
  '5xl': 'text-3xl sm:text-4xl md:text-5xl lg:text-5xl',
  '6xl': 'text-4xl sm:text-5xl md:text-6xl lg:text-6xl',
  '7xl': 'text-5xl sm:text-6xl md:text-7xl lg:text-7xl',
  '8xl': 'text-6xl sm:text-7xl md:text-8xl lg:text-8xl',
  '9xl': 'text-7xl sm:text-8xl md:text-9xl lg:text-9xl',
};

// Text size to class mapping with responsive font sizes
const textSizeClasses: Record<TextSize, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  base: 'text-sm sm:text-base',
  lg: 'text-base sm:text-lg',
  xl: 'text-lg sm:text-xl',
  '2xl': 'text-xl sm:text-2xl',
};

// Default level to size mapping
const defaultLevelSizes: Record<HeadingLevel, HeadingSize> = {
  h1: '4xl',
  h2: '3xl',
  h3: '2xl',
  h4: 'xl',
  h5: 'lg',
  h6: 'base',
};

// Default level to weight mapping
const defaultLevelWeights: Record<HeadingLevel, string> = {
  h1: 'font-bold',
  h2: 'font-semibold',
  h3: 'font-semibold',
  h4: 'font-medium',
  h5: 'font-medium',
  h6: 'font-medium',
};

// Default text weight mapping
const defaultTextWeight = 'font-normal';

/**
 * Dynamic Heading Component
 * 
 * A flexible heading component that supports various sizes and semantic HTML.
 * Includes default styling that can be overridden with className.
 * 
 * @example
 * ```tsx
 * // Basic usage
 * <Heading>Default Heading</Heading>
 * 
 * // With custom level and size
 * <Heading as="h2" size="3xl">Custom Heading</Heading>
 * 
 * // With custom classes
 * <Heading className="text-primary font-bold mb-4">
 *   Styled Heading
 * </Heading>
 * ```
 */
export const Heading: React.FC<HeadingProps> = ({
  children,
  as,
  level,
  size,
  className,
  style,
  onClick,
  id,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedby,
  'data-testid': dataTestid,
  'data-cy': dataCy,
  ...props
}) => {
  // Determine the heading level
  const headingLevel = as || level || 'h2';
  
  // Determine size (use provided size, or default based on level)
  const headingSize = size || defaultLevelSizes[headingLevel];
  
  // Get default weight for the heading level
  const defaultWeight = defaultLevelWeights[headingLevel];
  
  // Build class names
  const classes = cn(
    // Size
    sizeClasses[headingSize],
    
    // Default styling
    'text-foreground',
    'tracking-tight',
    'leading-tight',
    defaultWeight,
    
    // Custom classes
    className
  );
  
  // Create the heading element
  const HeadingElement = headingLevel as keyof JSX.IntrinsicElements;
  
  return (
    <HeadingElement
      className={cn('font-sofia-pro font-medium', classes)}
      style={style}
      onClick={onClick}
      id={id}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedby}
      data-testid={dataTestid}
      data-cy={dataCy}
      {...props}
    >
      {children}
    </HeadingElement>
  );
};

/**
 * Dynamic Text Component
 * 
 * A flexible text component that supports various sizes and semantic HTML.
 * Includes default styling that can be overridden with className.
 * 
 * @example
 * ```tsx
 * // Basic usage
 * <Text>Default text</Text>
 * 
 * // With custom element and size
 * <Text as="span" size="lg">Custom text</Text>
 * 
 * // With custom classes
 * <Text className="text-primary font-medium mb-2">
 *   Styled text
 * </Text>
 * ```
 */
export const Text: React.FC<TextProps> = ({
  children,
  as = 'p',
  size = 'base',
  className,
  style,
  onClick,
  id,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedby,
  'data-testid': dataTestid,
  'data-cy': dataCy,
  ...props
}) => {
  // Build class names
  const classes = cn(
    // Size
    textSizeClasses[size],
    
    // Default styling
    'text-foreground',
    'leading-normal',
    defaultTextWeight,
    
    // Custom classes
    className
  );
  
  // Create the text element
  const TextElement = as as keyof JSX.IntrinsicElements;
  
  return (
    <TextElement
      className={classes}
      style={style}
      onClick={onClick}
      id={id}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedby}
      data-testid={dataTestid}
      data-cy={dataCy}
      {...props}
    >
      {children}
    </TextElement>
  );
};

// Convenience components for common heading levels
export const H1: React.FC<Omit<HeadingProps, 'as' | 'level'>> = (props) => (
  <Heading as="h1" {...props} />
);

export const H2: React.FC<Omit<HeadingProps, 'as' | 'level'>> = (props) => (
  <Heading as="h2" {...props} />
);

export const H3: React.FC<Omit<HeadingProps, 'as' | 'level'>> = (props) => (
  <Heading as="h3" {...props} />
);

export const H4: React.FC<Omit<HeadingProps, 'as' | 'level'>> = (props) => (
  <Heading as="h4" {...props} />
);

export const H5: React.FC<Omit<HeadingProps, 'as' | 'level'>> = (props) => (
  <Heading as="h5" {...props} />
);

export const H6: React.FC<Omit<HeadingProps, 'as' | 'level'>> = (props) => (
  <Heading as="h6" {...props} />
);

// Convenience components for common text elements
export const P: React.FC<Omit<TextProps, 'as'>> = (props) => (
  <Text as="p" {...props} />
);

export const Span: React.FC<Omit<TextProps, 'as'>> = (props) => (
  <Text as="span" {...props} />
);

export const Label: React.FC<Omit<TextProps, 'as'>> = (props) => (
  <Text as="label" {...props} />
);

export const Small: React.FC<Omit<TextProps, 'as'>> = (props) => (
  <Text as="small" {...props} />
);

export const Strong: React.FC<Omit<TextProps, 'as'>> = (props) => (
  <Text as="strong" {...props} />
);

export const Em: React.FC<Omit<TextProps, 'as'>> = (props) => (
  <Text as="em" {...props} />
);

export const Code: React.FC<Omit<TextProps, 'as'>> = (props) => (
  <Text as="code" {...props} />
);

// Export types for external use
export type {
  HeadingProps,
  HeadingLevel,
  HeadingSize,
  TextProps,
  TextElement,
  TextSize,
};
