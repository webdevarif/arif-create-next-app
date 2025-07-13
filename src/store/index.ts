import { configureStore } from '@reduxjs/toolkit';
import subscriptionReducer from './subscriptionSlice';

export const store = configureStore({
  reducer: {
    subscription: subscriptionReducer,
    // Add your other reducers here
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 