'use server';

import { auth } from '@/app/[locale]/lib/auth';
import { StoreService } from '@/app/[locale]/services/main';

export interface StoreSettingsData {
  phone_otp?: string[];
  order_limit?: number;
}

export interface StoreUpdateData {
  name?: string;
  url?: string;
  is_active?: boolean;
}

export interface CourierConfigData {
  steadfast_apikey?: string;
  steadfast_secretkey?: string;
  pathao_client_id?: string;
  pathao_client_secret?: string;
  pathao_grant_type?: string;
  pathao_username?: string;
  pathao_password?: string;
}

/**
 * Get store settings
 */
export async function getStoreSettings(storeId: number): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const ownerId = parseInt(session.user.id, 10);
    
    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    if (!store) {
      return { success: false, error: 'Store not found or access denied' };
    }

    // Get store settings from the service
    const settings = await StoreService.getStoreSettings(storeId);
    return { success: true, data: settings };

  } catch (error) {
    console.error('[StoreActions] Error getting store settings:', error);
    return { success: false, error: 'Failed to fetch store settings' };
  }
}

/**
 * Update store settings
 */
export async function updateStoreSettings(
  storeId: number, 
  settings: StoreSettingsData
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const ownerId = parseInt(session.user.id, 10);
    
    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    if (!store) {
      return { success: false, error: 'Store not found or access denied' };
    }

    // Update store settings
    const result = await StoreService.updateStoreSettings(storeId, settings);
    return { success: true, data: result };

  } catch (error) {
    console.error('[StoreActions] Error updating store settings:', error);
    return { success: false, error: 'Failed to update store settings' };
  }
}

/**
 * Update store information
 */
export async function updateStoreInformation(
  storeId: number, 
  data: StoreUpdateData
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const ownerId = parseInt(session.user.id, 10);
    
    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    if (!store) {
      return { success: false, error: 'Store not found or access denied' };
    }

    // Update store information
    const result = await StoreService.updateStore(storeId, data, ownerId);
    return { success: true, data: result };

  } catch (error) {
    console.error('[StoreActions] Error updating store information:', error);
    return { success: false, error: 'Failed to update store information' };
  }
}

/**
 * Update courier configuration
 */
export async function updateCourierConfiguration(
  storeId: number, 
  config: CourierConfigData
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const ownerId = parseInt(session.user.id, 10);
    
    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    if (!store) {
      return { success: false, error: 'Store not found or access denied' };
    }

    // Update courier configuration
    const result = await StoreService.updateCourierConfiguration(storeId, config);
    return { success: true, data: result };

  } catch (error) {
    console.error('[StoreActions] Error updating courier configuration:', error);
    return { success: false, error: 'Failed to update courier configuration' };
  }
}

/**
 * Get store by ID with ownership verification
 */
export async function getStoreById(storeId: number): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const ownerId = parseInt(session.user.id, 10);
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    
    if (!store) {
      return { success: false, error: 'Store not found or access denied' };
    }

    return { success: true, data: store };

  } catch (error) {
    console.error('[StoreActions] Error getting store:', error);
    return { success: false, error: 'Failed to fetch store' };
  }
}

/**
 * Regenerate API key for store
 */
export async function regenerateApiKey(storeId: number): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const ownerId = parseInt(session.user.id, 10);
    
    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    if (!store) {
      return { success: false, error: 'Store not found or access denied' };
    }

    // Regenerate API key
    const result = await StoreService.regenerateApiKey(storeId, ownerId);
    return { success: true, data: result };

  } catch (error) {
    console.error('[StoreActions] Error regenerating API key:', error);
    return { success: false, error: 'Failed to regenerate API key' };
  }
} 

/**
 * Get courier config for a store
 */
export async function getCourierConfig(storeId: number): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }
    const ownerId = parseInt(session.user.id, 10);
    // Verify store ownership and get store
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    if (!store) {
      return { success: false, error: 'Store not found or access denied' };
    }
    // Return only the courier config fields
    const config = {
      steadfast_apikey: store.steadfast_apikey || '',
      steadfast_secretkey: store.steadfast_secretkey || '',
      pathao_client_id: store.pathao_client_id || '',
      pathao_client_secret: store.pathao_client_secret || '',
      pathao_grant_type: store.pathao_grant_type || '',
      pathao_username: store.pathao_username || '',
      pathao_password: store.pathao_password || '',
    };
    return { success: true, data: config };
  } catch (error) {
    console.error('[StoreActions] Error getting courier config:', error);
    return { success: false, error: 'Failed to fetch courier config' };
  }
} 