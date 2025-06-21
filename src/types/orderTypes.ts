import { orders as Order } from "@prisma/client";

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
    message?: string;
    error?: string;
    order?: Order;
    orders?: Order[];
}
