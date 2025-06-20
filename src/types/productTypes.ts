/**
 * Represents a single product returned from the WordPress API.
 * Based on the structure from WordPressAPI.md.
 */
export interface ProductData {
    id: number;
    name: string;
    slug: string;
    sku: string;
    price: string;
    regular_price: string;
    sale_price: string;
    stock_status: 'instock' | 'outofstock' | 'onbackorder';
    stock_quantity: number | null;
    image_url: string;
    categories: string[];
    permalink: string;
}

/**
 * Represents the successful response from the product search API endpoint.
 */
export interface ProductSearchResponse {
    success: true;
    data: {
        products: ProductData[];
        total: number;
    };
}

/**
 * Represents a generic API result for product operations,
 * used for communication between services and API routes.
 */
export interface ProductResult {
    success: boolean;
    message?: string;
    error?: string;
    products?: ProductData[];
    total?: number;
}
  