import { configureStore } from '@reduxjs/toolkit';
import subscriptionReducer from './subscriptionSlice';
import storeReducer from './storeSlice';
import managementReducer from './managementSlice';
import storeSettingsReducer from './storeSettingsSlice';
import notificationReducer from './notificationSlice';
import authReducer from './authSlice';

export const store = configureStore({
  reducer: {
    subscription: subscriptionReducer,
    stores: storeReducer,
    management: managementReducer,
    storeSettings: storeSettingsReducer,
    notifications: notificationReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 