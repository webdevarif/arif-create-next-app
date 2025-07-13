import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SubscriptionPlan } from '@/types/core';

interface SubscriptionState {
  plan: string | null;
  planLimits: SubscriptionPlan | null;
  paymentStatus: string | null;
}

const initialState: SubscriptionState = {
  plan: null,
  planLimits: null,
  paymentStatus: null,
};

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    setSubscription(state, action: PayloadAction<SubscriptionState>) {
      state.plan = action.payload.plan;
      state.planLimits = action.payload.planLimits;
      state.paymentStatus = action.payload.paymentStatus;
    },
    clearSubscription(state) {
      state.plan = null;
      state.planLimits = null;
      state.paymentStatus = null;
    },
  },
});

export const { setSubscription, clearSubscription } = subscriptionSlice.actions;
export default subscriptionSlice.reducer; 