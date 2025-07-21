import React from 'react';
import AbandonedHeading from './heading';
import AbandonedTableClean from './abandoned-table-clean';

const AbandonedPageWrapper = ({ storeId }: { storeId: number }) => (
  <div className='space-y-10'>
    <AbandonedHeading />
    <AbandonedTableClean storeId={storeId} />
  </div>
);

export default AbandonedPageWrapper; 