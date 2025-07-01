import { Store, StoreData, StoreResult, District, DistrictSearchResponse, DistrictResult } from "@/types/storeTypes";
import { v4 as uuidv4 } from 'uuid';
import { db } from "@/lib/db";
import RESPONSE_CODE from "@/lib/response-code";
import { NextRequest } from "next/server";
import { getProtocol } from "@/lib/utils";

/**
 * Store Class - OOP Style
 */
export class StoreService {
    private data: StoreData;

    constructor(data: StoreData) {
        this.data = {
            is_active: true,
            is_verified: false,
            created_at: new Date(),
            updated_at: new Date(),
            ...data
        };
    }

    // Getters
    get id(): number | undefined { return this.data.id; }
    get name(): string { return this.data.name; }
    get url(): string { return this.data.url; }
    get isVerified(): boolean { return this.data.is_verified || false; }
    get isActive(): boolean { return this.data.is_active || false; }
    get ownerId(): number { return this.data.owner_id; }
    get apiKey(): string | undefined { return this.data.api_key; }
    get createdAt(): Date { return this.data.created_at || new Date(); }
    get updatedAt(): Date { return this.data.updated_at || new Date(); }

    // Methods
    toDatabaseFormat(): any {
        return {
            ...this.data,
            created_at: this.createdAt,
            updated_at: this.updatedAt,
        };
    }
    
    toPublicFormat(): any {
        const { api_key, ...publicData } = this.data;
        return publicData;
    }

    // Static factory methods
    static fromDatabase(data: any): StoreService {
        return new StoreService(data);
    }

    static create(data: StoreData): StoreService {
        return new StoreService(data);
    }

    // Generate API key
    static generateApiKey(): string {
        return `fsc_${uuidv4().replace(/-/g, '')}`;
    }

    // Extract domain from URL
    static extractDomain(url: string): string {
        try {
            const urlObj = new URL(url);
            return urlObj.hostname.replace('www.', '');
        } catch (error) {
            // If URL parsing fails, try to extract domain manually
            const cleanUrl = url.replace(/^https?:\/\//, '').replace(/^www\./, '');
            return cleanUrl.split('/')[0];
        }
    }

    // Check if store exists by domain
    static async storeExistsByDomain(url: string): Promise<StoreData | null> {
        try {
            console.log("[STORE_SERVICE] Database client:", !!db);
            console.log("[STORE_SERVICE] Database stores:", !!db?.stores);
            
            const domain = StoreService.extractDomain(url);
            const store = await db.stores.findFirst({
                where: {
                    url: {
                        contains: domain
                    }
                }
            });
            return store ? StoreService.fromDatabase(store).toPublicFormat() : null;
        } catch (error) {
            console.error("[STORE_SERVICE] Error checking store by domain:", error);
            return null;
        }
    }

    static async storeExistsById(storeId: number): Promise<StoreData | null> {
        try {
            const store = await db.stores.findFirst({
                where: {
                    id: storeId,
                }
            });
            return store ? StoreService.fromDatabase(store).toPublicFormat() : null;
        } catch (error) {
            console.error("[STORE_SERVICE] Error checking store by ID:", error);
            return null;
        }
    }

    static async storeExistsByIdAndApiKey(storeId: number, apiKey: string): Promise<StoreData | null> {
        const store = await db.stores.findFirst({
            where: {
              id: storeId,
              api_key: apiKey,
            //   is_verified: true
            }
        });
        return store ? StoreService.fromDatabase(store).toPublicFormat() : null;
    }

    static async storeExistsByApiKey(apiKey: string): Promise<StoreData | null> {
        const store = await db.stores.findFirst({
            where: {
                api_key: apiKey,
                // is_verified: true
            }
        });
        return store ? StoreService.fromDatabase(store).toPublicFormat() : null;
    }

    static async storeExistsByIdAndUrlAndApiKey(storeId: number, url: string, apiKey: string): Promise<StoreData | null> {
        const domain = StoreService.extractDomain(url);
        const store = await db.stores.findFirst({
            where: {
                id: storeId,
                url: domain,
                api_key: apiKey,
                // is_verified: true
            }
        });
        return store ? StoreService.fromDatabase(store).toPublicFormat() : null;
    }

    static async storeExistsByUrlAndApiKey(url: string, apiKey: string): Promise<StoreData | null> {
        const domain = StoreService.extractDomain(url);
        const store = await db.stores.findFirst({
            where: {
                url: domain,
                api_key: apiKey,
                is_active: true
            }
        });
        return store ? StoreService.fromDatabase(store).toPublicFormat() : null;
    }

    // Static methods
    static async createStore(data: Omit<StoreData, 'owner_id' | 'api_key'>, ownerId: number): Promise<StoreResult> {
        try {
            // Check if a store with the same domain already exists
            const domain = StoreService.extractDomain(data.url);
            const existingStore = await StoreService.storeExistsByDomain(domain);

            if (existingStore) {
                return {
                    success: false,
                    code: RESPONSE_CODE.STORE_DOMAIN_ALREADY_EXISTS,
                    error: "A store with this domain already exists. Each domain can only be connected once. please disconnect from your store and try again.",
                };
            }

            const generatedApiKey = StoreService.generateApiKey();

            if (generatedApiKey) {
                const newStore = await db.stores.create({
                    data: {
                        name: data.name,
                        url: domain,
                        owner_id: ownerId,
                        api_key: StoreService.generateApiKey(),
                        is_active: false,
                        is_verified: true,
                    }
                });
                return {
                    success: true,
                    code: RESPONSE_CODE.STORE_CREATION_SUCCESS,
                    message: "Store created successfully!",
                    store: newStore,
                };
            } else {
                return {
                    success: false,
                    code: RESPONSE_CODE.STORE_API_KEY_GENERATION_FAILED,
                    error: "Failed to generate API key.",
                };
            }
        } catch (error) {
            console.error("[STORE_SERVICE] Error creating store:", error);
            
            // Check for foreign key constraint error (owner_id doesn't exist)
            if (
                typeof error === 'object' && error !== null &&
                'code' in error && (error as any).code === 'P2003' &&
                'meta' in error && (error as any).meta?.field_name === 'owner_id'
            ) {
                return {
                    success: false,
                    code: RESPONSE_CODE.STORE_CREATION_FAILED,
                    error: "The specified owner does not exist. Please provide a valid user ID.",
                };
            }
            
            // Check for table doesn't exist error
            if (
                typeof error === 'object' && error !== null &&
                'code' in error && (error as any).code === 'P2021'
            ) {
                return {
                    success: false,
                    code: RESPONSE_CODE.STORE_CREATION_FAILED,
                    error: "Store system is not initialized. Please contact support.",
                };
            }
            
            return {
                success: false,
                code: RESPONSE_CODE.STORE_CREATION_FAILED,
                error: "Failed to create store.",
            };
        }
    }

    /**
     * Get a single store by its ID, ensuring it belongs to the specified owner.
     */
    static async getStoreById(storeId: number): Promise<Store | null> {
        try {
            const store = await db.stores.findFirst({
                where: {
                    id: storeId,
                },
            });
            return store;
        } catch (error) {
            console.error("[STORE_SERVICE] Error getting store by ID:", error);
            return null;
        }
    }

    /**
     * Get a single store by its ID, ensuring it belongs to the specified owner.
     */
    static async getStoreByIdAndOwnerId(storeId: number, ownerId: number): Promise<Store | null> {
        try {
            const store = await db.stores.findFirst({
                where: {
                    id: storeId,
                    owner_id: ownerId, // Security check
                },
            });
            return store;
        } catch (error) {
            console.error("[STORE_SERVICE] Error getting store by ID:", error);
            return null;
        }
    }

    /**
     * Get all stores for a specific owner.
     */
    static async getStoresByOwner(ownerId: number): Promise<Store[]> {
        try {
            console.log("[STORE_SERVICE] Database client in getStoresByOwner:", !!db);
            console.log("[STORE_SERVICE] Database stores in getStoresByOwner:", !!db?.stores);
            
            const stores = await db.stores.findMany({
                where: { owner_id: ownerId },
                orderBy: { created_at: 'desc' },
            });
            return stores;
        } catch (error) {
            console.error("[STORE_SERVICE] Error getting stores by owner:", error);
            return [];
        }
    }

    static async getStoreByApiKey(apiKey: string): Promise<Store | null> {
        const store = await db.stores.findFirst({
        where: {
          api_key: apiKey,
          is_active: true
        },
        include: {
          User: {
            select: {
              id: true
            }
          }
        }
      });

        return store;
    }

    static async getStoreByIdAndOwner(storeId: number, ownerId: number): Promise<Store | null> {
        const store = await db.stores.findFirst({
        where: {
          id: storeId,
          owner_id: ownerId,
          is_active: true
        }
      });

        return store;
    }

    /**
     * Update an existing store's data.
     */
    static async updateStore(storeId: number, data: Partial<Omit<StoreData, 'id' | 'owner_id' | 'api_key'>>, ownerId: number): Promise<StoreResult> {
        try {
            const store = await this.getStoreByIdAndOwnerId(storeId, ownerId);
            if (!store) {
                return { success: false, error: "Store not found or access denied." };
            }

            // If URL is being updated, check for domain uniqueness
            if (data.url && data.url !== store.url) {
                const existingStore = await StoreService.storeExistsByDomain(data.url);
                if (existingStore && existingStore.id !== storeId) {
                    return {
                        success: false,
                        code: RESPONSE_CODE.STORE_DOMAIN_ALREADY_EXISTS,
                        error: "A store with this domain already exists. Each domain can only be connected once. please disconnect from your store and try again.",
                    };
                }
            }

            const updatedStore = await db.stores.update({
                where: { id: storeId },
                data: {
                    ...data,
                    updated_at: new Date(),
                },
            });

            return {
                success: true,
                code: RESPONSE_CODE.STORE_UPDATE_SUCCESS,
                message: "Store updated successfully!",
                store: updatedStore,
            };
        } catch (error) {
            console.error("[STORE_SERVICE] Error updating store:", error);
            return {
                success: false,
                code: RESPONSE_CODE.STORE_UPDATE_FAILED,
                error: "Failed to update store.",
            };
        }
    }

    /**
     * Delete a store.
     */
    static async deleteStore(storeId: number, ownerId: number): Promise<StoreResult> {
        try {
            const store = await this.getStoreByIdAndOwnerId(storeId, ownerId);
            if (!store) {
                return { success: false, error: "Store not found or access denied." };
            }

            await db.stores.delete({
                where: { id: storeId },
            });

            return {
                success: true,
                code: RESPONSE_CODE.STORE_DELETION_SUCCESS,
                message: "Store deleted successfully!",
            };
        } catch (error) {
            console.error("[STORE_SERVICE] Error deleting store:", error);
            return {
                success: false,
                code: RESPONSE_CODE.STORE_DELETION_FAILED,
                error: "Failed to delete store.",
            };
        }
    }

    /**
     * Regenerate the API key for a store.
     */
    static async regenerateApiKey(storeId: number, ownerId: number): Promise<StoreResult> {
        try {
            const store = await this.getStoreByIdAndOwnerId(storeId, ownerId);
            if (!store) {
                return { success: false, error: "Store not found or access denied." };
            }

            const newApiKey = StoreService.generateApiKey();
            const updatedStore = await db.stores.update({
                where: { id: storeId },
                data: {
                    api_key: newApiKey,
                    updated_at: new Date(),
                },
            });

            return {
                success: true,
                code: RESPONSE_CODE.STORE_API_KEY_REGENERATION_SUCCESS,
                message: "API key regenerated successfully!",
                store: updatedStore,
            };
        } catch (error) {
            console.error("[STORE_SERVICE] Error regenerating API key:", error);
            return {
                success: false,
                code: RESPONSE_CODE.STORE_API_KEY_REGENERATION_FAILED,
                error: "Failed to regenerate API key.",
            };
        }
    }

    /**
     * Fetches districts from a connected WordPress store.
     * @param store The store object, containing the URL and API key.
     * @param request The incoming NextRequest to determine the protocol.
     * @returns A promise that resolves to a DistrictResult.
     */
    static async getDistricts(store: Store, request: NextRequest): Promise<DistrictResult> {
        if (!store.url || !store.api_key) {
            return {
                success: false,
                code: RESPONSE_CODE.STORE_URL_OR_API_KEY_MISSING,
                error: 'Store URL or API key is missing.',
            };
        }

        try {
            const protocol = getProtocol(request as unknown as Request);
            const searchUrl = `${protocol}://${store.url}/wp-json/fast-courier/v1/districts`;
            console.log(`[StoreService] Fetching districts from: ${searchUrl}`);

            const response = await fetch(searchUrl, {
                headers: {
                    'x-api-key': store.api_key,
                    'Content-Type': 'application/json',
                },
                signal: AbortSignal.timeout(20000), // 20 seconds
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData?.message || `The store responded with status ${response.status}`;
                console.error(`[StoreService] Error fetching districts from ${store.url}: ${errorMessage}`);
                return {
                    success: false,
                    code: RESPONSE_CODE.DISTRICT_FETCH_FAILED,
                    error: `Failed to fetch districts: ${errorMessage}`,
                };
            }

            const result: DistrictSearchResponse | { success: false, message: string } = await response.json();

            if (result.success && result.data.districts) {
                return {
                    success: true,
                    code: RESPONSE_CODE.DISTRICT_FETCHED,
                    districts: (result.data.districts || []).map(d => ({
                        label: d?.label || '',
                        value: d?.value || ''
                    })),
                    total: result.data.districts.length,
                };
            } else {
                const errorMessage = (result as { message: string }).message || 'The store returned an unspecified error.';
                return {
                    success: false,
                    code: RESPONSE_CODE.DISTRICT_FETCH_FAILED,
                    error: errorMessage,
                };
            }
        } catch (error) {
            console.error(`[StoreService] Network or other error when fetching districts for ${store.url}:`, error);
            if (error instanceof Error) {
                if (error.name === 'AbortError' || error.name === 'TimeoutError') {
                    return { 
                        success: false, 
                        code: RESPONSE_CODE.DISTRICT_FETCH_FAILED, 
                        error: 'The request to the store timed out.' };
                }
                return { 
                    success: false, 
                    code: RESPONSE_CODE.DISTRICT_FETCH_FAILED, 
                    error: error.message 
                };
            }
            return {
                success: false,
                code: RESPONSE_CODE.DISTRICT_FETCH_FAILED,
                error: 'An unexpected error occurred while fetching districts.',
            };
        }
    }
}
  