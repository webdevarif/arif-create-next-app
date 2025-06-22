import { getDashboardMenusByKeys, DASHBOARD } from '@/lib/routes';
import { Icons } from '@/components/common/icons';
import DashLayout from '@/components/layouts/DashLayout';
import Navbar from '@/components/app-sidebar/navbar';
import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/utils/seo';
import Heading from './heading';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StoreService } from '@/services/StoreService';

export const metadata = allPagesMetadata.stores;

const StoreDetailPage = async ({ params }: { params: Promise<{ store_id: string }> }) => {
  const { store_id } = await params;
  
  const store = await StoreService.getStoreById(parseInt(store_id, 10));
  const session = await auth();
  if (!session?.user?.id) {
    return redirect('/login');  
  }
  
  // Get dynamic store dashboard menus with store-specific URLs
  const dashMenus = getDashboardMenusByKeys(["STORE_DASHBOARD", "STORE_ORDERS", "STORE_CUSTOMERS", "SETTINGS"],  `/dashboard/${store_id}`);
  
  return (
    <DashLayout
      sidebar={<Navbar menus={dashMenus} />}
      sidebarFooter={<MenuCard />}
      >
        <div className='space-y-10'>
          <Heading store={store}/>
        </div>
    </DashLayout> 
  );
};

export default StoreDetailPage;