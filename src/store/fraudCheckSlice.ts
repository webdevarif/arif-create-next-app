import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface CourierInfo {
  name: string;
  logo: string;
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
}

export interface SummaryInfo {
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
}

export interface CourierData {
  status: string;
  courierData: {
    pathao: CourierInfo;
    steadfast: CourierInfo;
    parceldex: CourierInfo;
    redx: CourierInfo;
    paperfly: CourierInfo;
    summary: SummaryInfo;
  };
  reports: any[];
}

export interface FraudCheckResult {
  phone: string;
  data: CourierData;
  riskLevel: 'low' | 'medium' | 'high' | 'new';
  riskLabel: string;
  timestamp: Date;
  aiSummary?: string;
  isAiSummaryLoading?: boolean;
}

export interface FraudCheckState {
  result: FraudCheckResult | null;
  loading: boolean;
  error: string | null;
  aiSummaryLoading: boolean;
}

const initialState: FraudCheckState = {
  result: null,
  loading: false,
  error: null,
  aiSummaryLoading: false,
};

// Async thunk for fraud check
export const performFraudCheck = createAsyncThunk(
  'fraudCheck/performCheck',
  async ({ storeId, phone }: { storeId: number; phone: string }, { rejectWithValue, getState }) => {
    try {
      // Get the store's API key from Redux state
      const state = getState() as any;
      const storeInfo = state.storeSettings?.storeInfo;
      const apiKey = storeInfo?.api_key;

      console.log('[FraudCheck] Full Redux state:', state);
      console.log('[FraudCheck] Store settings state:', state.storeSettings);
      console.log('[FraudCheck] Store info from Redux:', storeInfo);
      console.log('[FraudCheck] API key from Redux:', apiKey);
      console.log('[FraudCheck] Store info keys:', storeInfo ? Object.keys(storeInfo) : 'No store info');

      if (!apiKey) {
        console.error('[FraudCheck] API key not found in store info. Available fields:', storeInfo ? Object.keys(storeInfo) : 'No store info');
        throw new Error('Store API key not found. Please check your store settings.');
      }

      const response = await fetch(`/api/stores/${storeId}/courier/fraud-check?phone=${encodeURIComponent(phone)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey,
        },
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('No courier data found for this phone number.');
        }
        if (response.status === 401) {
          throw new Error('Authentication failed. Please check your store API key.');
        }
        throw new Error('An error occurred while fetching data.');
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch courier data');
      }

      // The API returns a different structure than expected
      const apiData = data.data;
      
      if (!apiData || !apiData.courierData) {
        throw new Error('Invalid courier data received from server.');
      }

      // Transform API response to match our expected structure
      const courierData = {
        status: 'success',
        courierData: apiData.courierData,
        reports: apiData.reports || [] // Reports are directly in apiData
      };

      console.log('[FraudCheck] API data structure:', Object.keys(apiData));
      console.log('[FraudCheck] Reports found:', apiData.reports?.length || 0);
      console.log('[FraudCheck] Reports data:', apiData.reports);

      const summary = apiData.courierData?.summary;

      if (!summary) {
        throw new Error('Invalid courier data received from server.');
      }

      let riskLevel: FraudCheckResult['riskLevel'] = 'low';
      let riskLabel = 'Low Risk';

      if (summary.total_parcel === 0) {
        riskLevel = 'new';
        riskLabel = 'New Customer';
      } else if (summary.success_ratio >= 95) {
        riskLevel = 'low';
        riskLabel = 'Low Risk';
      } else if (summary.success_ratio >= 80) {
        riskLevel = 'medium';
        riskLabel = 'Medium Risk';
      } else {
        riskLevel = 'high';
        riskLabel = 'High Risk';
      }

      return {
        phone: apiData.phone,
        data: courierData,
        riskLevel,
        riskLabel,
        timestamp: new Date(),
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'An unknown error occurred.');
    }
  }
);

// Async thunk for AI summary
export const generateAiSummary = createAsyncThunk(
  'fraudCheck/generateAiSummary',
  async ({ storeId, result }: { storeId: number; result: FraudCheckResult }, { rejectWithValue, getState }) => {
    try {
      // Get the store's API key from Redux state
      const state = getState() as any;
      const storeInfo = state.storeSettings?.storeInfo;
      const apiKey = storeInfo?.api_key;

      if (!apiKey) {
        throw new Error('Store API key not found. Please check your store settings.');
      }

      // Send the complete courier data including reports for comprehensive AI analysis
      const payload = {
        courierData: {
          ...result.data.courierData,
          summary: result.data.courierData.summary
        },
        courierReports: result.data.reports || [], // Send reports at top level
        phone: result.phone
      };

      console.log('[AI Summary] Sending payload with reports:', payload.courierReports?.length || 0);

      const response = await fetch(`/api/stores/${storeId}/ai/risk-summary`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-API-Key': apiKey,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch AI summary');
      }

      return data.data.summary;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to generate AI summary');
    }
  }
);

const fraudCheckSlice = createSlice({
  name: 'fraudCheck',
  initialState,
  reducers: {
    clearResult: (state) => {
      state.result = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    setPhoneNumber: (state, action: PayloadAction<string>) => {
      // This can be used if you want to track phone number in Redux
    },
  },
  extraReducers: (builder) => {
    builder
      // Fraud check
      .addCase(performFraudCheck.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(performFraudCheck.fulfilled, (state, action) => {
        state.loading = false;
        state.result = action.payload;
        state.error = null;
      })
      .addCase(performFraudCheck.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // AI summary
      .addCase(generateAiSummary.pending, (state) => {
        state.aiSummaryLoading = true;
      })
      .addCase(generateAiSummary.fulfilled, (state, action) => {
        state.aiSummaryLoading = false;
        if (state.result) {
          state.result.aiSummary = action.payload;
          state.result.isAiSummaryLoading = false;
        }
      })
      .addCase(generateAiSummary.rejected, (state, action) => {
        state.aiSummaryLoading = false;
        if (state.result) {
          state.result.aiSummary = 'সুপারিশ পেতে ব্যর্থ হয়েছে।';
          state.result.isAiSummaryLoading = false;
        }
      });
  },
});

export const { clearResult, clearError, setPhoneNumber } = fraudCheckSlice.actions;
export default fraudCheckSlice.reducer;