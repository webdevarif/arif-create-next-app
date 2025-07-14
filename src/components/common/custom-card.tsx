import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/app/[locale]/lib/utils';

interface CustomCardProps {
    children: React.ReactNode;
    className?: string;
}


const CustomCard: React.FC<CustomCardProps> = ({ children, className, ...props }) => {
  return (
    <Card className={cn("w-full mb-5 bg-[#225e56] text-white relative z-0 before:content-[''] before:absolute before:top-5 before:left-2/4 before:-translate-x-2/4 before:w-[calc(100%-3rem)] before:h-full before:rounded-b-[9px] before:bg-[#225e56]/30 before:z-[-1]", className)} {...props}>
      {children}
    </Card>
  )
}

export default CustomCard;