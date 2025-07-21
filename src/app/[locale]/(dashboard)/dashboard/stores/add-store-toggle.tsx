'use client';
import React, { useState } from 'react';
import AddStoreForm from '@/app/[locale]/_components/forms/storeForms/add-store-form';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/app/[locale]/lib/utils';
import { useTranslations } from 'next-intl';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store';
import { fetchStores } from '@/store/storeSlice';
import { useSession } from 'next-auth/react';

interface AddStoreToggleProps {
  className?: string;
}

const AddStoreToggle = ({ className }: AddStoreToggleProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const t = useTranslations('Store');
    const dispatch = useDispatch<AppDispatch>();
    const { data: session } = useSession();

    const handleStoreAdded = async () => {
        setIsOpen(false);
        // Refresh the stores data in Redux
        if (session?.user?.id) {
            try {
                await dispatch(fetchStores(parseInt(session.user.id, 10)));
            } catch (error) {
                console.error('Failed to refresh stores:', error);
            }
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
                <Button
                    variant={'destructive'}
                    size={'sm'}
                    className={cn('', className)}>
                    <Icons.storePlus className='w-4 me-2'/>
                    <span>{t('add')}</span>
                </Button>
            </SheetTrigger>
            <SheetContent className="w-[500px] sm:w-[400px] overflow-y-auto">
                <SheetHeader className="pb-6 mb-6 border-b border-border">
                    <SheetTitle className="text-xl font-semibold">
                        Add New Store
                    </SheetTitle>
                    <SheetDescription className="text-sm text-muted-foreground mt-1">
                        Enter your store URL to connect it with Fast Courier. The store name will be automatically extracted from the URL.
                    </SheetDescription>
                </SheetHeader>
                <AddStoreForm onSuccess={handleStoreAdded} />
            </SheetContent>
        </Sheet>
    );
};

export default AddStoreToggle;