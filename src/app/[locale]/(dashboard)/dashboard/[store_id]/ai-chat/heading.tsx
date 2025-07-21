import React from 'react';
import { Icons } from '@/components/icons';

const AIChatHeading = () => (
  <div className='flex flex-col gap-4'>
    <div className='flex items-center gap-3'>
      <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10'>
        <Icons.ai className='h-6 w-6 text-primary' />
      </div>
      <div>
        <h1 className='text-2xl font-bold text-foreground'>AI Chat Assistant</h1>
        <p className='text-muted-foreground'>
          Intelligent chatbot with memory and order creation capabilities
        </p>
      </div>
    </div>
  </div>
);

export default AIChatHeading; 