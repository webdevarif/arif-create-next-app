import { createAsyncThunk } from '@reduxjs/toolkit';
import { CourierValidationService } from '@/app/[locale]/services/external';
import {
  setSteadfastValidating,
  setSteadfastValidationResult,
  setPathaoValidating,
  setPathaoValidationResult,
} from '@/store/storeSettingsSlice';

/**
 * Validate Steadfast credentials
 */
export const validateSteadfastCredentials = createAsyncThunk(
  'courierValidation/validateSteadfast',
  async (
    { storeId, apiKey, secretKey }: { storeId: number; apiKey: string; secretKey: string },
    { dispatch }
  ) => {
    if (!apiKey || !secretKey) {
      dispatch(setSteadfastValidationResult({ 
        isValid: false, 
        error: 'API Key and Secret Key are required' 
      }));
      return { success: false };
    }

    dispatch(setSteadfastValidating(true));
    
    try {
      const result = await CourierValidationService.validateSteadfastCredentials(storeId, apiKey, secretKey);
      
      if (result.success) {
        dispatch(setSteadfastValidationResult({
          isValid: true,
          balance: result.balance,
        }));
      } else {
        dispatch(setSteadfastValidationResult({
          isValid: false,
          error: result.error,
        }));
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Network error occurred';
      dispatch(setSteadfastValidationResult({
        isValid: false,
        error: errorMessage,
      }));
      return { success: false, error: errorMessage };
    } finally {
      dispatch(setSteadfastValidating(false));
    }
  }
);

/**
 * Validate Pathao credentials
 */
export const validatePathaoCredentials = createAsyncThunk(
  'courierValidation/validatePathao',
  async (
    { 
      storeId, 
      clientId, 
      clientSecret, 
      username, 
      password 
    }: { 
      storeId: number; 
      clientId: string; 
      clientSecret: string; 
      username: string; 
      password: string 
    },
    { dispatch }
  ) => {
    if (!clientId || !clientSecret || !username || !password) {
      dispatch(setPathaoValidationResult({ 
        isValid: false, 
        error: 'All Pathao credentials are required' 
      }));
      return { success: false };
    }

    dispatch(setPathaoValidating(true));
    
    try {
      const result = await CourierValidationService.validatePathaoCredentials(
        storeId, 
        clientId, 
        clientSecret, 
        username, 
        password
      );
      
      if (result.success) {
        dispatch(setPathaoValidationResult({
          isValid: true,
        }));
      } else {
        dispatch(setPathaoValidationResult({
          isValid: false,
          error: result.error,
        }));
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Network error occurred';
      dispatch(setPathaoValidationResult({
        isValid: false,
        error: errorMessage,
      }));
      return { success: false, error: errorMessage };
    } finally {
      dispatch(setPathaoValidating(false));
    }
  }
); 