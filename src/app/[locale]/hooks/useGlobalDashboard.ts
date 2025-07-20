import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { fetchGlobalDashboardData } from '@/store/globalDashboardSlice';
import useSWR from 'swr';
import { API_ROUTES } from '@/app/[locale]/lib/routes';

const fetcher = async (url: string) => {
  console.log('[useGlobalDashboard] Fetching from:', url);
  const response = await fetch(url);
  if (!response.ok) {
    const errorData = await response.json();
    console.error('[useGlobalDashboard] SWR error:', errorData);
    throw new Error(errorData.message || 'Failed to fetch dashboard data');
  }
  const data = await response.json();
  console.log('[useGlobalDashboard] SWR data received:', data);
  return data.data;
};

export const useGlobalDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const globalDashboardState = useSelector((state: RootState) => state.globalDashboard);

  // SWR configuration
  const { data: swrData, error: swrError, mutate } = useSWR(
    API_ROUTES.GLOBAL_DASHBOARD.BASE,
    fetcher,
    {
      refreshInterval: 30000, // Refresh every 30 seconds
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      onError: (error) => {
        console.error('[useGlobalDashboard] SWR error:', error);
      },
    }
  );

  // Sync SWR data with Redux when SWR data changes
  useEffect(() => {
    if (swrData && !globalDashboardState.loading) {
      console.log('[useGlobalDashboard] Syncing SWR data with Redux');
      dispatch(fetchGlobalDashboardData.fulfilled(swrData, 'swr-sync', undefined));
    }
  }, [swrData, dispatch, globalDashboardState.loading]);

  // Manual refresh function
  const refresh = async () => {
    try {
      console.log('[useGlobalDashboard] Manual refresh triggered');
      await dispatch(fetchGlobalDashboardData()).unwrap();
      await mutate(); // Also refresh SWR cache
    } catch (error) {
      console.error('[useGlobalDashboard] Manual refresh error:', error);
    }
  };

  // Initial data fetch if not already loaded
  useEffect(() => {
    if (!globalDashboardState.stats && !globalDashboardState.loading && !swrData) {
      console.log('[useGlobalDashboard] Initial data fetch');
      dispatch(fetchGlobalDashboardData());
    }
  }, [dispatch, globalDashboardState.stats, globalDashboardState.loading, swrData]);

  return {
    // Data
    stats: globalDashboardState.stats,
    chartData: globalDashboardState.chartData,
    topStores: globalDashboardState.topStores,
    orderStatusData: globalDashboardState.orderStatusData,
    
    // State
    loading: globalDashboardState.loading,
    error: globalDashboardState.error || swrError?.message,
    lastUpdated: globalDashboardState.lastUpdated,
    
    // Actions
    refresh,
    mutate,
    
    // Raw state for debugging
    globalDashboardState,
  };
}; 