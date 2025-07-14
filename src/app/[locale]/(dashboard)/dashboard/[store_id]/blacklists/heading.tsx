'use client';
import { StoreEntityData } from '@/app/[locale]/types';
import { Button } from '@/components/ui/button';
import { AddBlacklistModal } from '@/app/[locale]/_components/modals/AddBlacklistModal';
import { useState } from 'react';
import { Icons } from '@/components/icons';

interface HeadingProps {
  store: StoreEntityData | null;
  onBlacklistAdded?: () => void;
}

const Heading = ({ store, onBlacklistAdded }: HeadingProps) => {
  const [modalOpen, setModalOpen] = useState(false);

  const handleBlacklistAdded = () => {
    setModalOpen(false);
    onBlacklistAdded?.();
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Blacklist</h1>
        <p className="text-muted-foreground">
          Manage blocked customers and phone numbers for {store?.name || 'your store'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button onClick={() => setModalOpen(true)}>
          <Icons.plus className="mr-2 h-4 w-4" />
          Add to Blacklist
        </Button>
      </div>
      
      <AddBlacklistModal 
        open={modalOpen} 
        onOpenChange={setModalOpen}
        onBlacklistAdded={handleBlacklistAdded}
        storeId={store?.id}
      />
    </div>
  );
};

export default Heading; 