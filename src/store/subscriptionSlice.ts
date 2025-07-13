import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { SubscriptionUsage } from '@/types/core';
import { getSubscriptionData } from '@/actions/subscriptionActions';

// Serializable version of SubscriptionLimits without functions
interface SerializableSubscriptionLimits {
  can_create_store: boolean;
  can_create_order: boolean;
  can_create_customer: boolean;
  can_send_otp: boolean;
  can_use_ai_summary: boolean;
  can_use_facebook_pixels: boolean;
  can_use_duplicate_order_stop: boolean;
  can_use_blacklist: boolean;
  can_use_abandoned_cart: boolean;
  can_use_incomplete_order: boolean;
  can_use_fraud_check: boolean;
  can_use_ai_chat: boolean;
  can_use_ai_recommendations: boolean;
  can_use_ai_risk_assessment: boolean;
}

interface SubscriptionState {
  plan: string | null;
  planLimits: (SubscriptionUsage & { limits: SerializableSubscriptionLimits }) | null;
  paymentStatus: string | null;
  endDate: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: SubscriptionState = {
  plan: null,
  planLimits: null,
  paymentStatus: null,
  endDate: null,
  loading: false,
  error: null,
};

// Async thunk to fetch subscription data
export const fetchSubscriptionData = createAsyncThunk(
  'subscription/fetchSubscriptionData',
  async () => {
    return await getSubscriptionData();
  }
);

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    setSubscription(state, action: PayloadAction<Omit<SubscriptionState, 'loading' | 'error'>>) {
      state.plan = action.payload.plan;
      state.planLimits = action.payload.planLimits;
      state.paymentStatus = action.payload.paymentStatus;
      state.endDate = action.payload.endDate;
      state.loading = false;
      state.error = null;
    },
    clearSubscription(state) {
      state.plan = null;
      state.planLimits = null;
      state.paymentStatus = null;
      state.endDate = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubscriptionData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubscriptionData.fulfilled, (state, action) => {
        state.loading = false;
        state.plan = action.payload.plan;
        state.planLimits = action.payload.planLimits;
        state.paymentStatus = action.payload.paymentStatus;
        state.endDate = action.payload.endDate;
        state.error = null;
      })
      .addCase(fetchSubscriptionData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch subscription data';
      });
  },
});

export const { setSubscription, clearSubscription } = subscriptionSlice.actions;
export default subscriptionSlice.reducer; 