'use client';
import { Store } from '@/types/storeTypes';
import Heading from './heading';
import OrdersTable from './order-table';

interface WrapperProps {
  store: Store | null;
  storeId: number;
}

const PageWrapper = ({ store, storeId }: WrapperProps) => {

  return (
    <div className='space-y-10'>
      <Heading store={store} />
      <OrdersTable storeId={storeId} />
    </div>
  );
};

export default PageWrapper; 