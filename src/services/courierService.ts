// src/services/courierService.ts

import { db } from "@/lib/db";
import { Store } from '@/types/storeTypes';
import { ApiCustomer, CustomerResult, CustomerSearchResponse } from '@/types/customerTypes';
import { customers as DbCustomer } from "@prisma/client";
import { CustomerCourierHistory } from "@/types/courierTypes";

/**
 * Store Class - OOP Style
 */
export class CourierService {
    private data: CustomerCourierHistory;

    constructor(data: CustomerCourierHistory) {
        this.data = {
            ...data
        };
    }

    // Getters
    get id(): number | undefined { return this.data.id; }
    get customer_id(): number { return this.data.customer_id; }
    get history_data(): JSON { return this.data.history_data; }

    // Methods
    toDatabaseFormat(): any {
        return {
            ...this.data,
        };
    }
    
    toPublicFormat(): any {
        return this.data;
    }

    // Static factory methods
    static fromDatabase(data: any): CourierService {
        return new CourierService(data);
    }

    static create(data: CustomerCourierHistory): CourierService {
        return new CourierService(data);
    }
}
  