import { configureStore } from '@reduxjs/toolkit';
import subscriptionReducer from './subscriptionSlice';
import storeReducer from './storeSlice';
import managementReducer from './managementSlice';
import storeSettingsReducer from './storeSettingsSlice';
import notificationReducer from './notificationSlice';
import authReducer from './authSlice';
import storeDashboardReducer from './storeDashboardSlice';
import globalDashboardReducer from './globalDashboardSlice';

export const store = configureStore({
  reducer: {
    subscription: subscriptionReducer,
    stores: storeReducer,
    management: managementReducer,
    storeSettings: storeSettingsReducer,
    notifications: notificationReducer,
    auth: authReducer,
    storeDashboard: storeDashboardReducer,
    globalDashboard: globalDashboardReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 