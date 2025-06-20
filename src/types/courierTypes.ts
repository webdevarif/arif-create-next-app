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