import { orders as Order } from "@prisma/client";
import { z } from "zod";

export type { Order };

/**
 * Interface for the data structure of an order, mirroring the Prisma schema.
 * This is used for type hinting and validation when creating or updating orders.
 */
export interface OrderData {
    id?: number;
    order_id: string;
    invoice_id?: string | null;
    order_date: Date;
    order_status?: string;
    steadfast_status?: string | null;
    steadfast_consignment_id?: string | null;
    steadfast_tracking_code?: string | null;
    pathao_status?: string | null;
    pathao_consignment_id?: string | null;
    pathao_tracking_code?: string | null;

    // Visitor/Origin Information
    origin?: string | null;
    device_type?: string | null;
    browser?: string | null;
    os?: string | null;
    ip_address?: string | null;
    user_agent?: string | null;
    referrer?: string | null;
    utm_source?: string | null;
    utm_medium?: string | null;
    utm_campaign?: string | null;
    utm_term?: string | null;
    utm_content?: string | null;

    // Customer Information
    customer_id?: number | null;

    // Billing Information
    billing_first_name?: string | null;
    billing_last_name?: string | null;
    billing_company?: string | null;
    billing_address: string;
    billing_city: string;
    billing_state?: string | null;
    billing_postcode?: string | null;
    billing_country?: string | null;
    billing_email?: string | null;
    billing_phone: string;

    // Shipping Information
    shipping_first_name?: string | null;
    shipping_last_name?: string | null;
    shipping_company?: string | null;
    shipping_address_1?: string | null;
    shipping_address_2?: string | null;
    shipping_city?: string | null;
    shipping_state?: string | null;
    shipping_postcode?: string | null;
    shipping_country?: string | null;

    // Order Items
    order_items?: string | null; // JSON string

    // Payment Information
    payment_method?: string | null;
    payment_method_title?: string | null;
    transaction_id?: string | null;
    payment_status?: string | null;

    // Shipping Information
    shipping_method?: string | null;
    shipping_total?: number | null;

    // Order Totals
    subtotal?: number | null;
    total_price: number;
    tax_total?: number | null;
    discount_total?: number | null;
    coupon_codes?: string | null;

    // Additional Information
    order_notes?: string | null;
    customer_note?: string | null;
    meta_data?: string | null; // JSON string

    // Store Information
    store_id: number;
    created_at?: Date;
    updated_at?: Date;
}

/**
 * Interface for the result of order operations.
 * This provides a standard way to return success/error states.
 */
export interface OrderResult {
    success: boolean;
    code?: string;
    message?: string;
    error?: string;
    order?: Order;
    orders?: Order[];
}

/**
 * Interface for the form data when adding an order.
 */
export interface AddOrderFormData {
    order_id: string;
    customer_id: number;
    order_date: Date;
    order_status: string;
}

/**
 * Zod schema for adding an order
 */
export const addOrderFormSchema = z.object({
    order_id: z.string().min(1, "Order ID is required"),
    invoice_id: z.string().optional(),
    order_date: z.string().optional(), // Will be converted to Date
    order_status: z.string().default("processing"),
    customer_id: z.number().optional(),
    
    // Billing Information
    billing_first_name: z.string().optional(),
    billing_last_name: z.string().optional(),
    billing_company: z.string().optional(),
    billing_address: z.string().min(1, "Billing address is required"),
    billing_city: z.string().min(1, "Billing city is required"),
    billing_state: z.string().optional(),
    billing_postcode: z.string().optional(),
    billing_country: z.string().optional(),
    billing_email: z.string().email().optional().or(z.literal("")),
    billing_phone: z.string().min(1, "Billing phone is required"),
    
    // Shipping Information
    shipping_first_name: z.string().optional(),
    shipping_last_name: z.string().optional(),
    shipping_company: z.string().optional(),
    shipping_address_1: z.string().optional(),
    shipping_address_2: z.string().optional(),
    shipping_city: z.string().optional(),
    shipping_state: z.string().optional(),
    shipping_postcode: z.string().optional(),
    shipping_country: z.string().optional(),
    
    // Order Items
    order_items: z.string().optional(), // JSON string
    
    // Payment Information
    payment_method: z.string().optional(),
    payment_method_title: z.string().optional(),
    transaction_id: z.string().optional(),
    payment_status: z.string().optional(),
    
    // Shipping Information
    shipping_method: z.string().optional(),
    shipping_total: z.number().optional(),
    
    // Order Totals
    subtotal: z.number().optional(),
    total_price: z.number().min(0, "Total price must be a positive number"),
    tax_total: z.number().optional(),
    discount_total: z.number().optional(),
    coupon_codes: z.string().optional(),
    
    // Additional Information
    order_notes: z.string().optional(),
    customer_note: z.string().optional(),
    meta_data: z.string().optional(), // JSON string
    
    // Attribution data
    origin: z.string().optional(),
    device_type: z.string().optional(),
    browser: z.string().optional(),
    os: z.string().optional(),
    ip_address: z.string().optional(),
    user_agent: z.string().optional(),
    referrer: z.string().optional(),
    utm_source: z.string().optional(),
    utm_medium: z.string().optional(),
    utm_campaign: z.string().optional(),
    utm_term: z.string().optional(),
    utm_content: z.string().optional(),
});

export type AddOrderFormSchemaType = z.infer<typeof addOrderFormSchema>;