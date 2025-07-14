import { configureStore } from '@reduxjs/toolkit';
import subscriptionReducer from './subscriptionSlice';
import storeReducer from './storeSlice';
import managementReducer from './managementSlice';
import storeSettingsReducer from './storeSettingsSlice';

export const store = configureStore({
  reducer: {
    subscription: subscriptionReducer,
    stores: storeReducer,
    management: managementReducer,
    storeSettings: storeSettingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 