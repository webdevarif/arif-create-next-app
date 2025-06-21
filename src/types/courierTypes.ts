// courierTypes.ts

// Types
export interface CustomerCourierHistory {
    id?: number;
    customer_id: number;
    history_data: JSON;
    created_at?: Date;
    updated_at?: Date;
}

export interface CustomerCourierHistoryResult {
    success: boolean;
    message?: string;
    error?: string;
    courier_history?: CustomerCourierHistory;
    courier_histories?: CustomerCourierHistory[];
}


// Steadfast Courier API Types

export interface SteadfastOrderRequest {
    invoice: string;
    recipient_name: string;
    recipient_phone: string;
    alternative_phone?: string;
    recipient_email?: string;
    recipient_address: string;
    cod_amount: number;
    note?: string;
    item_description?: string;
    total_lot?: number;
    delivery_type?: number; // 0 = home delivery, 1 = Point Delivery/Steadfast Hub Pick Up
  }
  
  export interface SteadfastBulkOrderRequest {
    data: SteadfastOrderRequest[];
  }
  
  export interface SteadfastOrderResponse {
    success: boolean;
    status: number;
    message: string;
    consignment?: {
      consignment_id: number;
      invoice: string;
      tracking_code: string;
      recipient_name: string;
      recipient_phone: string;
      recipient_address: string;
      cod_amount: number;
      status: string;
      note?: string;
      created_at: string;
      updated_at: string;
    };
  }
  
  export interface SteadfastBulkOrderResponse {
    status: number;
    data: Array<{
      invoice: string;
      recipient_name: string;
      recipient_address: string;
      recipient_phone: string;
      cod_amount: string;
      note?: string;
      consignment_id: number | null;
      tracking_code: string | null;
      status: 'success' | 'error';
    }>;
  }

// --- Steadfast Tracking API Types ---

export interface SteadfastTrackingEvent {
  id: number;
  consignment_id: number;
  text: string;
  created_at: string;
  deliveryman?: {
    name: string;
    phone: string;
  } | null;
}

export interface SteadfastConsignmentDetails {
  cus_name: string;
  cus_address: string;
  cus_phone: string;
  cod_amount: number;
  track_id: string;
  invoice: string;
  status: number;
  rider?: {
    name: string;
    phone: string;
  } | null;
  currenthub?: {
    name: string;
    phone: string;
  } | null;
}

export type SteadfastTrackingResponse = [SteadfastConsignmentDetails, SteadfastTrackingEvent[]];






