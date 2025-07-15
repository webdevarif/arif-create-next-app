import { createAsyncThunk } from '@reduxjs/toolkit';
import { StoreService } from '@/app/[locale]/services/main';
import { setStoreInfo, setWpSiteSettings } from '@/store/storeSettingsSlice';

export const fetchStoreSettings = createAsyncThunk(
  'storeSettings/fetch',
  async (storeId: number, { dispatch }) => {
    const result = await StoreService.getStoreSettings(storeId);
    if (result.success && result.data) {
      dispatch(setWpSiteSettings(result.data));
    }
    return result;
  }
);

export const updateStoreSettings = createAsyncThunk(
  'storeSettings/update',
  async ({ storeId, settings }: { storeId: number; settings: any }, { dispatch }) => {
    const result = await StoreService.updateStoreSettings(storeId, settings);
    if (result.success) {
      // Refresh the settings after update
      const refreshResult = await StoreService.getStoreSettings(storeId);
      if (refreshResult.success && refreshResult.data) {
        dispatch(setWpSiteSettings(refreshResult.data));
      }
    }
    return result;
  }
); 