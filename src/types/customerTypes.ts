import { z } from "zod";
import { validatePhoneNumber } from "@/lib/phone-validation";

/**
 * Represents the billing or shipping address of a customer from the API.
 */
export interface CustomerData {
    id?: number;
    first_name: string;
    last_name: string;
    email?: string;
    phone: string;
    billing_address: string;
    billing_state: string;
    store_id: number;
    date_created: string;
    last_order_date: string | null;
    total_spent?: string | null;
    order_count?: number | null;
    courier_data?: any | null;
}

export interface CustomerResult {
    success: boolean;
    message?: string;
    error?: string;
    code?: string;
    customer?: CustomerData;
    customers?: CustomerData[];
    total?: number;
}


// Register Form Schema
export const addCustomerFormSchema = z.object({
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string().optional(),
    email: z.union([
        z.string().email("Invalid email address"),
        z.string().length(0)
    ]).optional(),
    phone: z.string().refine((phone) => validatePhoneNumber(phone).isValid, {
        message: "Invalid phone number format"
    }),
    billing_address: z.string().min(1, "Billing address is required"),
    billing_state: z.string().min(1, "Billing state is required"),
    store_id: z.number().min(1, "Store ID is required").optional(),
});

export type AddCustomerFormSchemaType = z.infer<typeof addCustomerFormSchema>;


// /**
//  * Represents a single customer returned from the WordPress API.
//  * Based on the structure from WordPressAPI.md.
//  */
// export interface ApiCustomer {
//     id: number;
//     username: string;
//     email?: string;
//     first_name: string;
//     last_name: string;
//     display_name?: string;
//     billing: ApiCustomerAddress;
//     shipping: ApiCustomerAddress;
//     date_created: string; // ISO 8601 date string
//     last_order_date: string | null; // ISO 8601 date string or null
//     total_spent: string;
//     order_count: number;
//     courier_data?: string | null; // JSON string from courier API
// }

// export interface CustomerData {
//     id?: number;
//     first_name: string;
//     last_name: string;
//     email?: string;
//     phone: string;
//     display_name?: string;
//     billing: ApiCustomerAddress;
//     shipping: ApiCustomerAddress;
//     date_created: string; // ISO 8601 date string
//     last_order_date: string | null; // ISO 8601 date string or null
//     total_spent?: string;
//     order_count?: number;
//     courier_data?: string | null; // JSON string from courier API
// }

// /**
//  * Represents the successful response from the customer search API endpoint.
//  */
// export interface CustomerSearchResponse {
//     success: boolean;
//     data: {
//         customers: ApiCustomer[];
//         total: number;
//     };
// }

// /**
//  * Represents a generic API result for customer operations,
//  * used for communication between services and API routes.
//  */
// export interface CustomerResult {
//     success: boolean;
//     message?: string;
//     error?: string;
//     customers?: ApiCustomer[];
//     total?: number;
// }

/**
 * Represents courier data structure from the external courier API.
 */
export interface CourierData {
    success: boolean;
    data?: any;
    lastUpdated?: string;
    error?: string;
}

/**
 * Represents the result of a courier data update operation.
 */
export interface CourierUpdateResult {
    success: boolean;
    data?: any;
    updated?: boolean;
    error?: string;
}
  
// /**
//  * Represents the schema for adding a customer.
//  */
// export const addCustomerFormSchema = z.object({
//     // Basic Information
//     name: z.string().optional(),
//     email: z.string().email().optional(),
//     phone: z.string().min(1, "Phone is required"),
    
//     // Billing Information
//     billing_first_name: z.string().optional(),
//     billing_last_name: z.string().optional(),
//     billing_company: z.string().optional(),
//     billing_address: z.string().optional(),
//     billing_city: z.string().optional(),
//     billing_state: z.string().optional(),
//     billing_postcode: z.string().optional(),
//     billing_country: z.string().optional(),
    
//     // Shipping Information
//     shipping_first_name: z.string().optional(),
//     shipping_last_name: z.string().optional(),
//     shipping_company: z.string().optional(),
//     shipping_address_1: z.string().optional(),
//     shipping_address_2: z.string().optional(),
//     shipping_city: z.string().optional(),
//     shipping_state: z.string().optional(),
//     shipping_postcode: z.string().optional(),
//     shipping_country: z.string().optional(),
    
//     // Store Information
//     store_id: z.number().min(1, "Store ID is required"),
// });

// export type AddCustomerFormSchemaType = z.infer<typeof addCustomerFormSchema>;
