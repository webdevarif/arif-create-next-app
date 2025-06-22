import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/common/icons';
import WebsitesList from './websites-list';
import { AddStoreModal } from '@/app/[locale]/_components/modals/AddStoreModal';
import { getDashboardMenusByKeys } from '@/lib/routes';
import DashLayout from '@/components/layouts/DashLayout';
import Navbar from '@/components/app-sidebar/navbar';
import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/utils/seo';

export const metadata = allPagesMetadata.stores;

// Dashboard Menu - Customizable array                          
const dashMenus = getDashboardMenusByKeys(['DASHBOARD', 'STORES', 'SETTINGS']);

const WebsitesPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleAddWebsite = () => {
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
  };

  return (
    <DashLayout
      sidebar={<Navbar menus={dashMenus} />}
      sidebarFooter={<MenuCard />}
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg xl:text-[28px] font-semibold">Stores</h2>
        <Button onClick={handleAddWebsite} className="flex items-center gap-2">
          <Icons.plus className="h-4 w-4" />
          <span>Add Store</span>
        </Button>
      </div>

      <WebsitesList />

      <AddStoreModal 
        isOpen={isAddModalOpen} 
        onClose={handleCloseModal} 
      />
    </DashLayout>
  );
};

export default WebsitesPage;