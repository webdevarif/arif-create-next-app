import React from 'react';

interface HugeAbandonedIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  color?: string;
}

const HugeAbandonedIcon: React.FC<HugeAbandonedIconProps> = ({ 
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
  <path d="M8.50175 16L5.50175 2.00006L2.00175 2" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/>
  <path d="M10.5018 22C11.3302 22 12.0018 21.3284 12.0018 20.5C12.0018 19.6716 11.3302 19 10.5018 19C9.67333 19 9.00175 19.6716 9.00175 20.5C9.00175 21.3284 9.67333 22 10.5018 22Z" stroke={color} strokeWidth="1.5"/>
  <path d="M17.5018 22C18.3302 22 19.0018 21.3284 19.0018 20.5C19.0018 19.6716 18.3302 19 17.5018 19C16.6733 19 16.0018 19.6716 16.0018 20.5C16.0018 21.3284 16.6733 22 17.5018 22Z" stroke={color} strokeWidth="1.5"/>
  <path d="M17.2449 2.2896C15.6482 1.45704 14.5018 2.68433 14.5018 2.68433C14.5018 2.68433 13.3553 1.45704 11.7586 2.2896C9.82472 3.29799 9.68585 7.24689 14.5018 9C19.3177 7.24689 19.1788 3.29799 17.2449 2.2896Z" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  <path d="M17.3097 18.9996H6.50566C6.50566 16.5707 8.578 15.9519 9.58611 16.0105H15.5224C20.7194 16.138 21.9983 11.162 21.9983 6.52003C21.998 6.51469 21.9936 6.51074 21.9883 6.51074L19.9817 6.52003M6.51041 6.51074L9.00619 6.52003" stroke={color} strokeWidth="1.5"/>
</svg>

);

export default HugeAbandonedIcon; 