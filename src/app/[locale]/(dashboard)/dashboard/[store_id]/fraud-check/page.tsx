import MenuCard from '@/components/app-sidebar/menu-card';
import { Metadata } from 'next';
import { allPagesMetadata } from '@/lib/seo';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StoreService } from '@/services/main';
import StoreLayout from '@/components/layouts/StoreLayout';
import { FraudCheckForm } from '@/app/[locale]/_components/forms/courierForms/fraudCheckForms';

export const metadata = allPagesMetadata.stores;

const FraudCheckPage = async ({ params }: { params: Promise<{ store_id: string }> }) => {
  const { store_id } = await params;
  
  const store = await StoreService.getStoreById(parseInt(store_id, 10));
  const session = await auth();
  if (!session?.user?.id) {
    return redirect('/login');  
  }
    
  return (
    <StoreLayout
      storeId={parseInt(store_id, 10)}
      sidebarFooter={<MenuCard />}
      >
        {store && store.id && <FraudCheckForm storeId={parseInt(store_id, 10)} />}
    </StoreLayout> 
  );
};

export default FraudCheckPage;