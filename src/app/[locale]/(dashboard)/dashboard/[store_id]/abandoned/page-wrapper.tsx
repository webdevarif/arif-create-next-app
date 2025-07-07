import React from 'react';
import AbandonedHeading from './heading';
import AbandonedTable from './abandoned-table';

const AbandonedPageWrapper = ({ storeId }: { storeId: number }) => (
  <div className='space-y-10'>
    <AbandonedHeading />
    <AbandonedTable storeId={storeId} />
  </div>
);

export default AbandonedPageWrapper; 