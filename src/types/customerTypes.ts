/**
 * Represents the billing or shipping address of a customer from the API.
 */
export interface ApiCustomerAddress {
    address_1: string;
    address_2: string;
    city: string;
    state: string;
    postcode: string;
    country: string;
    phone?: string; // Only available in billing address
}

/**
 * Represents a single customer returned from the WordPress API.
 * Based on the structure from WordPressAPI.md.
 */
export interface ApiCustomer {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    display_name: string;
    billing: ApiCustomerAddress;
    shipping: ApiCustomerAddress;
    date_created: string; // ISO 8601 date string
    last_order_date: string | null; // ISO 8601 date string or null
    total_spent: string;
    order_count: number;
}

/**
 * Represents the successful response from the customer search API endpoint.
 */
export interface CustomerSearchResponse {
    success: true;
    data: {
        customers: ApiCustomer[];
        total: number;
    };
}

/**
 * Represents a generic API result for customer operations,
 * used for communication between services and API routes.
 */
export interface CustomerResult {
    success: boolean;
    message?: string;
    error?: string;
    customers?: ApiCustomer[];
    total?: number;
}
  