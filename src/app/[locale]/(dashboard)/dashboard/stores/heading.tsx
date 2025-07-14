'use client';
import React, { useState } from 'react';
import AddStoreForm from '@/app/[locale]/_components/forms/storeForms/add-store-form';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/app/[locale]/lib/utils';
import { useTranslations } from 'next-intl';

interface HeadingProps {
  className?: string;
}

const Heading = ({ className }: HeadingProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const t = useTranslations('Store');
  return (
    <div className={cn(`space-y-6`, className)}>
        {/* HEADING */}
        <div className={cn(`flex justify-between items-center`)}>
            <h2 className="text-xl xl:text-[28px] font-semibold">{t('title')}</h2>
            <Button variant="primary" className="flex items-center gap-2" onClick={() => setIsOpen(!isOpen)}>
                <Icons.plus className="h-4 w-4" />
                <span>{t('add')}</span>
            </Button>
        </div>
        {isOpen && <AddStoreForm />}
    </div>
  )
}

export default Heading;