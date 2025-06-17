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
  billing_address: string;
  billing_city: string;
  order_items: string;
  subtotal: number;
  steadfast_status: string | null;
  pathao_status: string | null;
  origin: string;
}

export function useOrders(storeId: string) {
  const { data, error, isLoading, mutate } = useSWR<Order[]>(
    storeId ? `/api/orders?storeId=${storeId}` : null,
    async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch orders');
      return res.json();
    }
  );

  return {
    orders: data,
    isLoading,
    isError: error,
    mutate
  };
} 