import { Store } from '@/types/storeTypes';
import { ProductResult, ProductSearchResponse } from '@/types/productTypes';

/**
 * ProductService - Interacts with the external WordPress Fast Courier API.
 * This service is responsible for fetching product data from a user's store.
 */
export class ProductService {
    /**
     * Searches for products in a connected WordPress store.
     * @param store The store object, containing the URL and API key.
     * @param query The search term for products.
     * @param limit The maximum number of products to return.
     * @returns A promise that resolves to a ProductResult.
     */
    static async searchProducts(
        store: Store,
        query: string,
        limit: number = 10
    ): Promise<ProductResult> {
        if (!store.url || !store.api_key) {
            return {
                success: false,
                error: 'Store URL or API key is missing.',
            };
        }

        try {
            const searchUrl = new URL('/wp-json/fast-courier/v1/products/search', store.url);
            searchUrl.searchParams.append('query', query);
            searchUrl.searchParams.append('limit', limit.toString());
            
            const response = await fetch(searchUrl.toString(), {
                headers: {
                    'X-API-Key': store.api_key,
                    'Content-Type': 'application/json',
                },
                // Add a timeout to prevent long waits for unresponsive sites
                signal: AbortSignal.timeout(20000), // 20 seconds
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData?.message || `The store responded with status ${response.status}`;
                console.error(`[ProductService] Error fetching products from ${store.url}: ${errorMessage}`);
                    return {
                        success: false,
                    error: `Failed to fetch products: ${errorMessage}`,
                    };
            }

            const result: ProductSearchResponse | { success: false, message: string } = await response.json();

            if (result.success) {
            return {
                success: true,
                    products: result.data.products,
                    total: result.data.total,
            };
            } else {
                // This case handles { success: false, message: "..." } from the plugin's API response
                const errorMessage = result.message || 'The store returned an unspecified error.';
            return {
                success: false,
                    error: errorMessage,
            };
            }
        } catch (error) {
            console.error(`[ProductService] Network or other error when searching products for ${store.url}:`, error);
             if (error instanceof Error) {
                if (error.name === 'AbortError') {
                    return { success: false, error: 'The request to the store timed out.' };
                }
                return { success: false, error: error.message };
            }
            return {
                success: false,
                error: 'An unexpected error occurred while searching for products.',
            };
        }
    }
}
  