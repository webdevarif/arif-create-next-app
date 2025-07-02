import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function useStoreStatus(storeId: number | null) {
  const { data, error, isLoading } = useSWR(
    storeId ? `/api/stores/${storeId}/status` : null,
    fetcher
  );

  return {
    storeStatus: data,
    isLoading,
    isError: error,
  };
}