import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { SubscriptionUsage } from '@/app/[locale]/types/core';
import { getSubscriptionData } from '@/app/[locale]/actions/subscriptionActions';
import { changePlanAction } from '@/app/[locale]/actions/authActions';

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
  userAccountStatus: boolean | null;
  loading: boolean;
  error: string | null;
}

const initialState: SubscriptionState = {
  plan: null,
  planLimits: null,
  paymentStatus: null,
  endDate: null,
  userAccountStatus: null,
  loading: false,
  error: null,
};

// Async thunk to fetch subscription data
export const fetchSubscriptionData = createAsyncThunk(
  'subscription/fetchSubscriptionData',
  async (_, { rejectWithValue }) => {
    try {
      // console.log('[fetchSubscriptionData] Starting subscription data fetch...');
      const result = await getSubscriptionData();
      // console.log('[fetchSubscriptionData] Result:', result);
      return result;
    } catch (error) {
      console.error('[fetchSubscriptionData] Error:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

// Async thunk to change plan
export const changePlan = createAsyncThunk(
  'subscription/changePlan',
  async (plan: 'FREE' | 'BASIC' | 'PRO' | 'ENTERPRISE', { getState }) => {
    const currentState = getState() as { subscription: SubscriptionState };
    const currentPlan = currentState.subscription.plan;
    
    // Determine if this is an upgrade (moving to a higher tier plan)
    const planHierarchy = ['FREE', 'BASIC', 'PRO', 'ENTERPRISE'];
    const currentPlanIndex = planHierarchy.indexOf(currentPlan || 'FREE');
    const newPlanIndex = planHierarchy.indexOf(plan);
    const isUpgrade = newPlanIndex > currentPlanIndex;
    
    const result = await changePlanAction({ plan });
    if (result.success) {
      // If it's an upgrade, set payment status to inactive and end date to null
      if (isUpgrade) {
        return {
          plan: plan,
          planLimits: currentState.subscription.planLimits, // Keep current limits until payment
          paymentStatus: 'inactive',
          endDate: null,
        };
      } else {
        // For downgrades or same plan, fetch updated subscription data
        return await getSubscriptionData();
      }
    } else {
      throw new Error(result.error || 'Failed to change plan');
    }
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
      state.userAccountStatus = action.payload.userAccountStatus;
      state.loading = false;
      state.error = null;
    },
    clearSubscription(state) {
      state.plan = null;
      state.planLimits = null;
      state.paymentStatus = null;
      state.endDate = null;
      state.userAccountStatus = null;
      state.loading = false;
      state.error = null;
    },
    updatePlanState(state, action: PayloadAction<{ plan: string; paymentStatus: string; endDate: string | null }>) {
      state.plan = action.payload.plan;
      state.paymentStatus = action.payload.paymentStatus;
      state.endDate = action.payload.endDate;
    },
    
    // Manual set subscription for testing
    setSubscriptionManually(state, action: PayloadAction<{ plan: string; planLimits: any; paymentStatus: string; endDate: string | null; userAccountStatus?: boolean | null }>) {
      // console.log('[subscriptionSlice] setSubscriptionManually called with:', action.payload);
      state.plan = action.payload.plan;
      state.planLimits = action.payload.planLimits;
      state.paymentStatus = action.payload.paymentStatus;
      state.endDate = action.payload.endDate;
      state.userAccountStatus = action.payload.userAccountStatus ?? null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubscriptionData.pending, (state) => {
        // console.log('[subscriptionSlice] fetchSubscriptionData.pending');
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubscriptionData.fulfilled, (state, action) => {
        // console.log('[subscriptionSlice] fetchSubscriptionData.fulfilled, payload:', action.payload);
        state.loading = false;
        // Add null checks to prevent errors
        if (action.payload) {
          state.plan = action.payload.plan;
          state.planLimits = action.payload.planLimits;
          state.paymentStatus = action.payload.paymentStatus;
          state.endDate = action.payload.endDate;
          state.userAccountStatus = action.payload.userAccountStatus;
        } else {
          // Set default values if payload is null/undefined
          state.plan = null;
          state.planLimits = null;
          state.paymentStatus = null;
          state.endDate = null;
          state.userAccountStatus = null;
        }
        state.error = null;
      })
      .addCase(fetchSubscriptionData.rejected, (state, action) => {
        // console.log('[subscriptionSlice] fetchSubscriptionData.rejected, error:', action.error);
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch subscription data';
      })
      .addCase(changePlan.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(changePlan.fulfilled, (state, action) => {
        state.loading = false;
        // Add null checks to prevent errors
        if (action.payload) {
          state.plan = action.payload.plan;
          state.planLimits = action.payload.planLimits;
          state.paymentStatus = action.payload.paymentStatus;
          state.endDate = action.payload.endDate;
        } else {
          // Set default values if payload is null/undefined
          state.plan = null;
          state.planLimits = null;
          state.paymentStatus = null;
          state.endDate = null;
        }
        state.error = null;
      })
      .addCase(changePlan.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to change plan';
      });
  },
});

export const { setSubscription, clearSubscription, updatePlanState, setSubscriptionManually } = subscriptionSlice.actions;
export default subscriptionSlice.reducer; 