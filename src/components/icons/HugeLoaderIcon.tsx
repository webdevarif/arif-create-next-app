import React from 'react';

interface HugeLoaderIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  color?: string;
}

const HugeLoaderIcon: React.FC<HugeLoaderIconProps> = ({ 
  size = 24, 
  color = "currentColor", 
  className = "",
  ...props 
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`animate-spin ${className}`}
    {...props}
  >
    <path d="M21 12a9 9 0 11-6.219-8.56" />
  </svg>
);

export default HugeLoaderIcon; 