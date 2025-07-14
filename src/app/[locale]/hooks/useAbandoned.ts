import useSWR, { mutate } from 'swr';
import { AbandonedEntity } from '@/app/[locale]/types';

interface UseAbandonedOptions {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
}

interface UseAbandonedReturn {
  abandoned: AbandonedEntity[];
  pagination: {
    total: number;
    total_pages: number;
    current_page: number;
    per_page: number;
  };
  isLoading: boolean;
  error: any;
  mutate: () => void;
}

export function useAbandoned(
  storeId: number,
  search: string = '',
  enabled: boolean = true,
  page: number = 1,
  limit: number = 10,
  sort: string = 'created_at_desc'
): UseAbandonedReturn {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    search,
    sort
  });

  const { data, error, isLoading } = useSWR(
    enabled ? `/api/stores/${storeId}/abandoned-cart?${params}` : null,
    async (url) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch abandoned carts');
      }
      return response.json();
    }
  );

  return {
    abandoned: data?.abandoned || [],
    pagination: data?.pagination || {
      total: 0,
      total_pages: 0,
      current_page: page,
      per_page: limit
    },
    isLoading,
    error,
    mutate: () => mutate(`/api/stores/${storeId}/abandoned-cart?${params}`)
  };
}

// Hook for converting abandoned cart to order
export function useConvertAbandonedToOrder() {
  const convertToOrder = async (storeId: number, abandonedId: number) => {
    const response = await fetch(`/api/stores/${storeId}/abandoned-cart/bulk-actions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        action: 'convert_to_order',
        ids: [abandonedId] 
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to convert abandoned cart to order');
    }

    return data;
  };

  const convertToOrderBulk = async (storeId: number, abandonedIds: number[]) => {
    const response = await fetch(`/api/stores/${storeId}/abandoned-cart/bulk-actions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        action: 'convert_to_order',
        ids: abandonedIds 
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to convert abandoned carts to orders');
    }

    return data;
  };

  return {
    convertToOrder,
    convertToOrderBulk
  };
} 