import useSWR from 'swr';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { fetchStoreDashboardData, clearDashboardData } from '@/store/storeDashboardSlice';
import { StoreStats, ChartData, OrderStatusData } from '@/app/[locale]/services/storeDashboard';

interface DashboardData {
  stats: StoreStats;
  chartData: ChartData[];
  orderStatusData: OrderStatusData[];
}

const fetcher = async (url: string): Promise<DashboardData> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch dashboard data');
  }
  const result = await response.json();
  return result.data;
};

/**
 * Custom hook for store dashboard data using SWR + Redux Toolkit
 * @param storeId The store ID to fetch data for
 * @param options SWR options
 * @returns Dashboard data with loading and error states
 */
export const useStoreDashboard = (
  storeId: number | null,
  options?: {
    refreshInterval?: number;
    revalidateOnFocus?: boolean;
    revalidateOnReconnect?: boolean;
  }
) => {
  const dispatch = useDispatch<AppDispatch>();
  
  // Get Redux state
  const { stats, chartData, orderStatusData, loading, error, lastFetched } = useSelector(
    (state: RootState) => state.storeDashboard
  );

  // SWR key
  const swrKey = storeId ? `/api/stores/${storeId}/dashboard` : null;

  // SWR hook
  const { data, error: swrError, mutate, isValidating } = useSWR<DashboardData>(
    swrKey,
    fetcher,
    {
      refreshInterval: options?.refreshInterval || 30000, // 30 seconds
      revalidateOnFocus: options?.revalidateOnFocus ?? false,
      revalidateOnReconnect: options?.revalidateOnReconnect ?? false,
      onSuccess: (data) => {
        // Update Redux state when SWR fetches new data
        dispatch({
          type: 'storeDashboard/setDashboardData',
          payload: data
        });
      },
      onError: (error) => {
        console.error('[useStoreDashboard] SWR error:', error);
      }
    }
  );

  // Manual refresh function
  const refresh = async () => {
    if (storeId) {
      try {
        await dispatch(fetchStoreDashboardData(storeId)).unwrap();
      } catch (error) {
        console.error('[useStoreDashboard] Manual refresh error:', error);
      }
    }
  };

  // Clear data function
  const clearData = () => {
    dispatch(clearDashboardData());
  };

  // Determine loading state
  const isLoading = loading || isValidating;

  // Determine error state
  const hasError = error || swrError;

  return {
    // Data
    stats,
    chartData,
    orderStatusData,
    
    // State
    loading: isLoading,
    error: hasError,
    lastFetched,
    
    // Actions
    refresh,
    clearData,
    mutate,
    
    // SWR specific
    isValidating,
    swrError,
  };
}; 