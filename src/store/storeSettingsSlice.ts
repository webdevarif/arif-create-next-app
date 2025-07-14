import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CourierValidationState {
  steadfast: {
    isValidating: boolean;
    isValid: boolean | null;
    balance?: number;
    error?: string;
  };
  pathao: {
    isValidating: boolean;
    isValid: boolean | null;
    error?: string;
  };
}

interface StoreSettingsState {
  storeInfo: any | null;
  courierConfig: any | null;
  wpSiteSettings: any | null;
  loading: boolean;
  error: string | null;
  courierValidation: CourierValidationState;
}

const initialState: StoreSettingsState = {
  storeInfo: null,
  courierConfig: null,
  wpSiteSettings: null,
  loading: false,
  error: null,
  courierValidation: {
    steadfast: {
      isValidating: false,
      isValid: null,
      balance: undefined,
      error: undefined,
    },
    pathao: {
      isValidating: false,
      isValid: null,
      error: undefined,
    },
  },
};

const storeSettingsSlice = createSlice({
  name: 'storeSettings',
  initialState,
  reducers: {
    setStoreInfo(state, action: PayloadAction<any>) {
      // Only store the store object, not {success, data, ...}
      state.storeInfo = action.payload;
    },
    setCourierConfig(state, action: PayloadAction<any>) {
      state.courierConfig = action.payload;
    },
    setWpSiteSettings(state, action: PayloadAction<any>) {
      state.wpSiteSettings = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    // Steadfast validation actions
    setSteadfastValidating(state, action: PayloadAction<boolean>) {
      state.courierValidation.steadfast.isValidating = action.payload;
    },
    setSteadfastValidationResult(state, action: PayloadAction<{ isValid: boolean; balance?: number; error?: string }>) {
      state.courierValidation.steadfast.isValid = action.payload.isValid;
      state.courierValidation.steadfast.balance = action.payload.balance;
      state.courierValidation.steadfast.error = action.payload.error;
    },
    resetSteadfastValidation(state) {
      state.courierValidation.steadfast = {
        isValidating: false,
        isValid: null,
        balance: undefined,
        error: undefined,
      };
    },
    // Pathao validation actions
    setPathaoValidating(state, action: PayloadAction<boolean>) {
      state.courierValidation.pathao.isValidating = action.payload;
    },
    setPathaoValidationResult(state, action: PayloadAction<{ isValid: boolean; error?: string }>) {
      state.courierValidation.pathao.isValid = action.payload.isValid;
      state.courierValidation.pathao.error = action.payload.error;
    },
    resetPathaoValidation(state) {
      state.courierValidation.pathao = {
        isValidating: false,
        isValid: null,
        error: undefined,
      };
    },
  },
});

export const { 
  setStoreInfo, 
  setCourierConfig, 
  setWpSiteSettings, 
  setLoading, 
  setError,
  setSteadfastValidating,
  setSteadfastValidationResult,
  resetSteadfastValidation,
  setPathaoValidating,
  setPathaoValidationResult,
  resetPathaoValidation,
} = storeSettingsSlice.actions;
export default storeSettingsSlice.reducer; 