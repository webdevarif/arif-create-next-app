import React from 'react';

interface HugeCheckIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  color?: string;
}

const HugeCheckIcon: React.FC<HugeCheckIconProps> = ({ 
  size = 24, 
  color = "currentColor", 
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
    {...props}
  >
    <polyline points="20,6 9,17 4,12" />
  </svg>
);

export default HugeCheckIcon; 