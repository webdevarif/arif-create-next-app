import { useEffect, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { 
  fetchAbandonedCarts, 
  convertAbandonedCartToOrder, 
  bulkActionAbandonedCarts,
  setSelectedItems,
  clearSelectedItems,
  setError
} from '@/store/abandonedCartSlice';
import useSWR from 'swr';
import { API_ROUTES } from '@/app/[locale]/lib/routes';

const fetcher = async (url: string) => {
  console.log('[useAbandonedCart] Fetching from:', url);
  const response = await fetch(url);
  if (!response.ok) {
    const errorData = await response.json();
    console.error('[useAbandonedCart] SWR error:', errorData);
    throw new Error(errorData.message || 'Failed to fetch abandoned carts');
  }
  const data = await response.json();
  console.log('[useAbandonedCart] SWR data received:', data);
  return data.data;
};

export const useAbandonedCart = (
  storeId: number,
  search: string = '',
  page: number = 1,
  perPage: number = 10,
  sort: string = 'created_at_desc'
) => {
  const dispatch = useDispatch<AppDispatch>();
  const abandonedCartState = useSelector((state: RootState) => state.abandonedCart);
  const syncRef = useRef(false);
  const initialFetchRef = useRef(false);

  // Build the SWR key
  const params = new URLSearchParams({
    page: page.toString(),
    limit: perPage.toString(),
    sort,
    ...(search && { search }),
  });
  
  const swrKey = search || page > 1 || perPage !== 10 || sort !== 'created_at_desc'
    ? API_ROUTES.ABANDONED_CART.SEARCH(storeId, params.toString())
    : API_ROUTES.ABANDONED_CART.BY_STORE(storeId);

  // SWR configuration - always call this hook
  const { data: swrData, error: swrError, mutate } = useSWR(
    swrKey,
    fetcher,
    {
      refreshInterval: 30000, // Refresh every 30 seconds
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      onError: (error) => {
        console.error('[useAbandonedCart] SWR error:', error);
        dispatch(setError(error.message));
      },
    }
  );

  // Always call useEffect hooks, but control their behavior with refs
  useEffect(() => {
    if (swrData && !abandonedCartState.loading && !syncRef.current) {
      console.log('[useAbandonedCart] Syncing SWR data with Redux');
      syncRef.current = true;
      dispatch(fetchAbandonedCarts.fulfilled(swrData, 'swr-sync', {
        storeId,
        search,
        page,
        perPage,
        sort,
      }));
    }
  });

  // Reset sync flag when data changes
  useEffect(() => {
    syncRef.current = false;
  }, [swrData]);

  // Initial data fetch if not already loaded
  useEffect(() => {
    if (!initialFetchRef.current && !abandonedCartState.data.length && !abandonedCartState.loading && !swrData) {
      console.log('[useAbandonedCart] Initial data fetch');
      initialFetchRef.current = true;
      dispatch(fetchAbandonedCarts({ storeId, search, page, perPage, sort }));
    }
  });

  // Manual refresh function
  const refresh = useCallback(async () => {
    try {
      console.log('[useAbandonedCart] Manual refresh triggered');
      await dispatch(fetchAbandonedCarts({ storeId, search, page, perPage, sort })).unwrap();
      await mutate(); // Also refresh SWR cache
    } catch (error) {
      console.error('[useAbandonedCart] Manual refresh error:', error);
    }
  }, [dispatch, storeId, search, page, perPage, sort, mutate]);

  // Convert abandoned cart to order
  const convertToOrder = useCallback(async (abandonedCartId: number) => {
    try {
      console.log('[useAbandonedCart] Converting to order:', abandonedCartId);
      const result = await dispatch(convertAbandonedCartToOrder({ storeId, abandonedCartId })).unwrap();
      await mutate(); // Refresh SWR cache
      return result;
    } catch (error) {
      console.error('[useAbandonedCart] Convert to order error:', error);
      throw error;
    }
  }, [dispatch, storeId, mutate]);

  // Bulk actions
  const bulkRemove = useCallback(async (ids: number[]) => {
    try {
      console.log('[useAbandonedCart] Bulk remove:', ids);
      const result = await dispatch(bulkActionAbandonedCarts({ storeId, action: 'remove', ids })).unwrap();
      await mutate(); // Refresh SWR cache
      return result;
    } catch (error) {
      console.error('[useAbandonedCart] Bulk remove error:', error);
      throw error;
    }
  }, [dispatch, storeId, mutate]);

  const bulkConvert = useCallback(async (ids: number[]) => {
    try {
      console.log('[useAbandonedCart] Bulk convert:', ids);
      const result = await dispatch(bulkActionAbandonedCarts({ storeId, action: 'convert', ids })).unwrap();
      await mutate(); // Refresh SWR cache
      return result;
    } catch (error) {
      console.error('[useAbandonedCart] Bulk convert error:', error);
      throw error;
    }
  }, [dispatch, storeId, mutate]);

  // Selection management
  const selectItem = useCallback((id: number) => {
    const newSelection = [...abandonedCartState.selectedItems, id];
    dispatch(setSelectedItems(newSelection));
  }, [dispatch, abandonedCartState.selectedItems]);

  const deselectItem = useCallback((id: number) => {
    const newSelection = abandonedCartState.selectedItems.filter(itemId => itemId !== id);
    dispatch(setSelectedItems(newSelection));
  }, [dispatch, abandonedCartState.selectedItems]);

  const selectAll = useCallback(() => {
    const allIds = abandonedCartState.data.map(cart => cart.id);
    dispatch(setSelectedItems(allIds));
  }, [dispatch, abandonedCartState.data]);

  const clearSelection = useCallback(() => {
    dispatch(clearSelectedItems());
  }, [dispatch]);

  return {
    // Data
    data: abandonedCartState.data,
    pagination: abandonedCartState.pagination,
    
    // State
    loading: abandonedCartState.loading,
    error: abandonedCartState.error || swrError?.message,
    convertingToOrder: abandonedCartState.convertingToOrder,
    bulkActionLoading: abandonedCartState.bulkActionLoading,
    selectedItems: abandonedCartState.selectedItems,
    
    // Actions
    refresh,
    convertToOrder,
    bulkRemove,
    bulkConvert,
    selectItem,
    deselectItem,
    selectAll,
    clearSelection,
    mutate,
    
    // Raw state for debugging
    abandonedCartState,
  };
}; 