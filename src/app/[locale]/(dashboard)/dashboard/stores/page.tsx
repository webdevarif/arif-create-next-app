import DashLayout from '@/components/layouts/DashLayout';
import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';
import PageContent from './page-content';
import AddStoreToggle from './add-store-toggle';

export const metadata = allPagesMetadata.stores;

const StoresPage = async () => {
  return (
    <DashLayout
      pageTitle='Stores'
      titleRightAction={<AddStoreToggle />}
      sidebarFooter={<MenuCard />}
      >
        <PageContent />
    </DashLayout> 
  );
};

export default StoresPage;