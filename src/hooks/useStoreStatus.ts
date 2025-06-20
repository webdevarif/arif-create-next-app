import useSWR from 'swr';

export type ConnectionStatus = 'checking' | 'connected' | 'disconnected' | 'error';

interface StoreStatusResponse {
  success: boolean;
  data: {
    connected: boolean;
    store_id?: string;
    store_url?: string;
    timestamp?: string;
  };
}

const fetcher = async (url: string): Promise<ConnectionStatus> => {
  try {
    // Use a short timeout for the status check to avoid long waits
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 seconds

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return 'disconnected';
    }

    const data: StoreStatusResponse = await response.json();
    if (data.success && data.data.connected) {
      return 'connected';
    }
    return 'disconnected';
  } catch (error) {
    // This could be a network error, CORS issue, timeout, or the site being down.
    console.error(`[useStoreStatus] Failed to fetch status from ${url}:`, error);
    return 'disconnected';
  }
};

export const useStoreStatus = (storeUrl: string | null | undefined) => {
  // The key for SWR is the full URL to the status endpoint.
  // If the storeUrl is invalid or null, `new URL` will throw, but we can handle it.
  let statusUrl: string | null = null;
  try {
      statusUrl = storeUrl ? new URL('/wp-json/fast-courier/v1/store/status', storeUrl).toString() : null;
  } catch (e) {
      // Handles cases where storeUrl is not a valid URL.
      statusUrl = null; 
  }

  const { data, error, isLoading } = useSWR<ConnectionStatus>(
    statusUrl, // SWR key. If null, SWR won't fetch.
    fetcher,
    {
      // Re-check status periodically, but not too often.
      refreshInterval: 60000, // 1 minute
      // Don't revalidate on focus, to avoid spamming the user's site.
      revalidateOnFocus: false,
      // Avoid retrying on error immediately, as the site might be down.
      shouldRetryOnError: false,
    }
  );

  let status: ConnectionStatus;

  if (!storeUrl || !statusUrl) {
    status = 'error';
  } else if (isLoading) {
    status = 'checking';
  } else if (error || !data) {
    // If SWR has an error, or data is undefined, it's a disconnected state.
    status = 'disconnected';
  } else {
    status = data;
  }

  return { status, isLoading, error };
}; 