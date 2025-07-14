'use client';

import { StoreEntityData } from '@/app/[locale]/types';
import SteadfastConfigurationForm from './steadfast-configuration-form';
import PathaoConfigurationForm from './pathao-configuration-form';

interface CourierConfigurationFormProps {
  store: StoreEntityData | null;
  storeId: number;
  onUpdate: () => void;
}

const CourierConfigurationForm = ({ store, storeId, onUpdate }: CourierConfigurationFormProps) => {
  return (
    <div className="space-y-12">
      <SteadfastConfigurationForm 
        store={store} 
        storeId={storeId} 
        onUpdate={onUpdate} 
      />
      
      <PathaoConfigurationForm 
        store={store} 
        storeId={storeId} 
        onUpdate={onUpdate} 
      />
    </div>
  );
};

export default CourierConfigurationForm; 