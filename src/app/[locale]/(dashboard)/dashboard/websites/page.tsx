'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/lib/icons';
import WebsitesList from './websites-list';
import { AddStoreModal } from '@/app/[locale]/_components/modals/AddStoreModal';

const WebsitesPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleAddWebsite = () => {
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold md:text-2xl">Websites</h2>
        <Button onClick={handleAddWebsite} className="flex items-center gap-2">
          <Icons.plus className="h-4 w-4" />
          <span>Add Website</span>
        </Button>
      </div>

      <WebsitesList />

      <AddStoreModal 
        isOpen={isAddModalOpen} 
        onClose={handleCloseModal} 
      />
    </div>
  );
};

export default WebsitesPage;