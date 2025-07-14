import { createAsyncThunk } from '@reduxjs/toolkit';
import { StoreService } from '@/app/[locale]/services/main';
import { setStoreInfo } from '@/store/storeSettingsSlice';

export const updateStoreSettings = createAsyncThunk(
  'storeSettings/update',
  async ({ storeId, settings, ownerId }: { storeId: number; settings: any; ownerId: number }, { dispatch }) => {
    const result = await StoreService.updateStore(storeId, settings, ownerId);
    if (result.success) {
      dispatch(setStoreInfo(result.store));
    }
    return result;
  }
); 