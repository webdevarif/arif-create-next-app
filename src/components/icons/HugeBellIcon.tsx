import React from 'react';

interface HugeBellIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  color?: string;
}

const HugeBellIcon: React.FC<HugeBellIconProps> = ({ 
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
    {...props}
  >
  <path d="M19 18V9.5C19 5.63401 15.866 2.5 12 2.5C8.13401 2.5 5 5.63401 5 9.5V18" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M20.5 18H3.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M13.5 20C13.5 20.8284 12.8284 21.5 12 21.5M10.5 20C10.5 20.8284 11.1716 21.5 12 21.5M12 21.5V20" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/>
  </svg>
);

export default HugeBellIcon; 