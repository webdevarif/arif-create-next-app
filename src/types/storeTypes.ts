import { stores as Store } from "@prisma/client";
import { z } from "zod";

export type { Store };

/**
 * Interface for creating or updating a store.
 * The owner_id will be added on the server from the session.
 */
export interface StoreData {
    id?: number;
    name: string;
    url: string;
    is_verified?: boolean;
    is_active?: boolean;
    owner_id: number;
    api_key?: string; // Generated on the server
    created_at?: Date;
    updated_at?: Date;
}

/**
 * Interface for the result of store operations.
 * This provides a standard way to return success/error states.
 */
export interface StoreResult {
    success: boolean;
    message?: string;
    error?: string;
    code?: string;
    store?: Store;
    stores?: Store[];
}

/**
 * Interface for the state of the AddStore form action.
 */
export interface AddStoreState {
    success: boolean;
    error?: string;
}

/**
 * Interface for a district (billing state) from the WordPress API.
 */
export interface District {
    value: string;
    label: string;
}

/**
 * Interface for the district search response from the WordPress API.
 */
export interface DistrictSearchResponse {
    success: true;
    data: {
        districts: District[];
    };
}

/**
 * Interface for the result of district operations.
 */
export interface DistrictResult {
    success: boolean;
    code?: string;
    message?: string;
    error?: string;
    districts?: District[];
    total?: number;
}




// Register Form Schema
export const addStoreFormSchema = z.object({
    url: z.string().min(1, "URL is required"),
    name: z.string().optional(),
});

export type AddStoreFormSchemaType = z.infer<typeof addStoreFormSchema>;