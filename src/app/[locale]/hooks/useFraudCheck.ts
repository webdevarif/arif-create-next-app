import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { 
  performFraudCheck, 
  generateAiSummary, 
  clearResult, 
  clearError,
  type FraudCheckResult 
} from '@/store/fraudCheckSlice';

export const useFraudCheck = (storeId: number) => {
  const dispatch = useAppDispatch();
  const { result, loading, error, aiSummaryLoading } = useAppSelector((state) => state.fraudCheck);

  const checkFraud = useCallback(async (phone: string) => {
    try {
      await dispatch(performFraudCheck({ storeId, phone })).unwrap();
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'An unknown error occurred' 
      };
    }
  }, [dispatch, storeId]);

  const generateSummary = useCallback(async (result: FraudCheckResult) => {
    try {
      await dispatch(generateAiSummary({ storeId, result })).unwrap();
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate AI summary' 
      };
    }
  }, [dispatch, storeId]);

  const clearFraudCheckResult = useCallback(() => {
    dispatch(clearResult());
  }, [dispatch]);

  const clearFraudCheckError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    result,
    loading,
    error,
    aiSummaryLoading,
    checkFraud,
    generateSummary,
    clearResult: clearFraudCheckResult,
    clearError: clearFraudCheckError,
  };
}; 