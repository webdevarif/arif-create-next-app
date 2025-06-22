import { getDashboardMenusByKeys } from '@/lib/routes';
import DashLayout from '@/components/layouts/DashLayout';
import Navbar from '@/components/app-sidebar/navbar';
import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/utils/seo';
import Heading from './heading';
import { StoreService } from '@/services/StoreService';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import StoreTable from './store-table';
export const metadata = allPagesMetadata.stores;

const dashMenus = getDashboardMenusByKeys();

const StoresPage = async () => {
  const session = await auth();
  if (!session?.user?.id) {
    return redirect('/login');  
  }
  const ownerId = parseInt(session.user.id, 10);
  const stores = await StoreService.getStoresByOwner(ownerId);
  return (
    <DashLayout
      sidebar={<Navbar menus={dashMenus} />}
      sidebarFooter={<MenuCard />}
      >
        <div className='space-y-10'>
          <Heading/>
          <StoreTable stores={stores} />
        </div>
    </DashLayout> 
  );
};

export default StoresPage;