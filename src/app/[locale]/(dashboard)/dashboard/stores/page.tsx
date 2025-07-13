import { getDashboardMenusByKeys } from '@/lib/routes';
import DashLayout from '@/components/layouts/DashLayout';
import MenuCard from '@/components/app-sidebar/menu-card';
import { allPagesMetadata } from '@/lib/seo';
import Heading from './heading';
import { StoreService } from '@/app/[locale]/services/main';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import StoreTable from './store-table';
import { Icons } from '@/components/icons';
import { Card, CardContent } from '@/components/ui/card';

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
      sidebarFooter={<MenuCard />}
      >
        <div className='space-y-10'>
          <Heading/>
          {stores.length > 0 ? (
            <StoreTable stores={stores} />
          ) : (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <Icons.storePlus className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  No stores found
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-center mb-6 max-w-md">
                  You haven&apos;t added any stores yet. Get started by adding your first store to manage your courier services.
                </p>
                <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors">
                  <Icons.plus className="h-4 w-4 mr-2" />
                  Add Store
                </button>
              </CardContent>
            </Card>
          )}
        </div>
    </DashLayout> 
  );
};

export default StoresPage;