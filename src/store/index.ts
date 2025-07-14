import { configureStore } from '@reduxjs/toolkit';
import subscriptionReducer from './subscriptionSlice';
import storeReducer from './storeSlice';
import managementReducer from './managementSlice';

export const store = configureStore({
  reducer: {
    subscription: subscriptionReducer,
    stores: storeReducer,
    management: managementReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 