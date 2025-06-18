import useSWR from "swr";

export interface Order {
  id: number;
  order_id: string;
  order_date: string;
  order_status: string;
  customer_name: string;
  total_price: number;
  shipping_total: number;
  discount_total: number;
  billing_phone: string;
  billing_city: string;
  billing_address: string;
  order_items: string;
  subtotal: number;
  steadfast_status: string | null;
  pathao_status: string | null;
  origin: string;
}

export function useOrders(storeId: string, page = 1, limit = 20) {
  const { data, error, isLoading, mutate } = useSWR<{ orders: Order[]; total: number }>(
    storeId ? `/api/orders?storeId=${storeId}&page=${page}&limit=${limit}` : null,
    async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch orders');
      return res.json();
    }
  );

  return {
    orders: data?.orders,
    total: data?.total,
    isLoading,
    isError: error,
    mutate,
  };
} 