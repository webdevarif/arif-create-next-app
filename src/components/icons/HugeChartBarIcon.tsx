import React from 'react';

interface HugeChartBarIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  color?: string;
}

const HugeChartBarIcon: React.FC<HugeChartBarIconProps> = ({ 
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
    <path d="M18 20V10" />
    <path d="M12 20V4" />
    <path d="M6 20v-6" />
  </svg>
);

export default HugeChartBarIcon; 