import { Icons } from "@/components/common/icons";
import React from 'react';
import { getCourierApiConfig } from '@/lib/utils';

// Base routes
export const LOGIN = "/login";
export const REGISTER = "/register";
export const ERROR = "/error";
export const ROOT = "/";
export const DASHBOARD = "/dashboard";
export const DEFAULT_LOGIN_REDIRECT = DASHBOARD;
export const API_AUTH_PREFIX = [
    "/api"
];

export const PUBLIC_ROUTES = [
    ROOT,
    "/products",
    "/about-us",
];

export const AUTH_ROUTES = [
    LOGIN,
    REGISTER,
];

export const PROTECTED_ROUTES = [
    DEFAULT_LOGIN_REDIRECT,
];

// API Base URLs
export const API_BASE = "/api";
export const API_STORES = `${API_BASE}/stores`;

// External Courier URLs
export const EXTERNAL_COURIER_URLS = {
  STEADFAST_TRACK: process.env.STEADFAST_COURIER_TRACK_URL || "https://steadfast.com.bd/track/consignment",
  PATHAO_TRACK: process.env.PATHAO_COURIER_TRACK_URL || "https://pathao.com/track", // placeholder
};

// Store WordPress API Base
export const WP_API_BASE = "/wp-json/fast-courier/v1";

// Store URL utilities
export const StoreUrlUtils = {
  /**
   * Extracts base domain from store URL (removes protocol)
   */
  extractBaseDomain: (url: string): string => {
    let baseUrl = url;
    if (baseUrl.startsWith('http://')) {
      baseUrl = baseUrl.replace('http://', '');
    } else if (baseUrl.startsWith('https://')) {
      baseUrl = baseUrl.replace('https://', '');
    }
    return baseUrl;
  },

  /**
   * Builds store WordPress API URL with protocol
   */
  buildStoreApiUrl: (baseDomain: string, endpoint: string, protocol: string = 'https'): string => {
    return `${protocol}://${baseDomain}${WP_API_BASE}${endpoint}`;
  },

  /**
   * Builds store WordPress API URL with fallback protocols
   */
  buildStoreApiUrlWithFallback: (baseDomain: string, endpoint: string): string[] => {
    // Check if it's a local domain (localhost, .local, .test, etc.)
    const isLocalDomain = baseDomain.includes('localhost') || 
                         baseDomain.includes('.local') || 
                         baseDomain.includes('.test') || 
                         baseDomain.includes('127.0.0.1') ||
                         baseDomain.includes('192.168.') ||
                         baseDomain.includes('10.0.');
    
    if (isLocalDomain) {
      // For local domains, prioritize HTTP to avoid SSL certificate issues
      return [
        `http://${baseDomain}${WP_API_BASE}${endpoint}`,
        `https://${baseDomain}${WP_API_BASE}${endpoint}`
      ];
    } else {
      // For production domains, prioritize HTTPS
      return [
        `https://${baseDomain}${WP_API_BASE}${endpoint}`,
        `http://${baseDomain}${WP_API_BASE}${endpoint}`
      ];
    }
  }
};

// API Route Keys with dynamic store_id support
export const API_ROUTES = {
    // Store routes
    STORES: {
        BASE: API_STORES,
        ADD: `${API_STORES}/add`,
        REGISTER: `${API_STORES}/register`,
        CONNECT: `${API_STORES}/connect`,
        BY_ID: (storeId: string | number) => `${API_STORES}/${storeId}`,
        UPDATE: (storeId: string | number) => `${API_STORES}/${storeId}`,
        DELETE: (storeId: string | number) => `${API_STORES}/${storeId}`,
        REGENERATE_KEY: (storeId: string | number) => `${API_STORES}/${storeId}/regenerate-key`,
        VERIFY_API_KEY: (storeId: string | number) => `${API_STORES}/${storeId}/verify-api-key`,
        ACCEPT_CONNECTION: (storeId: string | number) => `${API_STORES}/${storeId}/accept-connection`,
    },

    // Store license routes
    LICENSE: {
        VERIFY_KEY: (storeId: string | number) => `${API_STORES}/${storeId}/license/verify-key`,
    },

    // Store districts routes
    DISTRICTS: {
        BY_STORE: (storeId: string | number) => `${API_STORES}/${storeId}/districts`,
    },

    // Store customers routes
    CUSTOMERS: {
        BY_STORE: (storeId: string | number) => `${API_STORES}/${storeId}/customers`,
        SEARCH: (storeId: string | number, params?: string) => 
            `${API_STORES}/${storeId}/customers${params ? `?${params}` : ''}`,
        ADD: (storeId: string | number) => `${API_STORES}/${storeId}/customers/add`,
        BULK_ACTIONS: (storeId: string | number) => `${API_STORES}/${storeId}/customers/bulk-actions`,
        BY_PHONE: (storeId: string | number, phone: string) => 
            `${API_STORES}/${storeId}/customers/${encodeURIComponent(phone)}`,
        COURIER_BY_PHONE: (storeId: string | number, phone: string) => 
            `${API_STORES}/${storeId}/customers/${encodeURIComponent(phone)}/courier`,
    },

    // Store orders routes
    ORDERS: {
        BY_STORE: (storeId: string | number) => `${API_STORES}/${storeId}/orders`,
        BY_ID: (storeId: string | number, orderId: string | number) => `${API_STORES}/${storeId}/orders/${orderId}`,
        BULK_ACTIONS: (storeId: string | number) => `${API_STORES}/${storeId}/orders/bulk-actions`,
        COURIER: `${API_STORES}/orders/courier`,
        COURIER_BY_ID: (orderId: string | number) => `${API_STORES}/orders/${orderId}/courier`,
    },

    // Store products routes
    PRODUCTS: {
        BY_STORE: (storeId: string | number) => `${API_STORES}/${storeId}/products`,
        SEARCH: (storeId: string | number, params?: string) => 
            `${API_STORES}/${storeId}/products${params ? `?${params}` : ''}`,
    },

    // Store courier routes
    COURIER: {
        STEADFAST: (storeId: string | number) => `${API_STORES}/${storeId}/courier/steadfast`,
        FRAUD_CHECK: (storeId: string | number) => `${API_STORES}/${storeId}/courier/fraud-check`,
        TRACK_BY_CODE: (storeId: string | number, trackingCode: string) => `${API_STORES}/${storeId}/courier/steadfast/track?trackingCode=${trackingCode}`,
        STEADFAST_CHECK_BALANCE: (storeId: string | number) => `${API_STORES}/${storeId}/courier/steadfast/check-balance`,
        STEADFAST_STATUS_BY_CID: (storeId: string | number, consignmentId: string) => `${API_STORES}/${storeId}/courier/steadfast/${consignmentId}`,
    },

    // Store OTP routes
    OTP: {
        SEND: (storeId: string | number) => `${API_STORES}/${storeId}/otp/send`,
        VERIFY: (storeId: string | number) => `${API_STORES}/${storeId}/otp/verify`,
        STATUS: (storeId: string | number) => `${API_STORES}/${storeId}/otp/status`,
    },

    // AI routes
    AI: {
        RISK_SUMMARY: (storeId: string | number) => `${API_STORES}/${storeId}/ai/risk-summary`,
    },

    // Store WordPress API routes
    STORE_WP_API: {
        DISTRICTS: (baseDomain: string, protocol: string = 'https') => 
            StoreUrlUtils.buildStoreApiUrl(baseDomain, '/districts', protocol),
        STATUS: (baseDomain: string, protocol: string = 'https') => 
            StoreUrlUtils.buildStoreApiUrl(baseDomain, '/store/status', protocol),
        PRODUCTS: (baseDomain: string, protocol: string = 'https') => 
            StoreUrlUtils.buildStoreApiUrl(baseDomain, '/products', protocol),
        ORDERS: (baseDomain: string, protocol: string = 'https') => 
            StoreUrlUtils.buildStoreApiUrl(baseDomain, '/orders', protocol),
        CUSTOMERS: (baseDomain: string, protocol: string = 'https') => 
            StoreUrlUtils.buildStoreApiUrl(baseDomain, '/customers', protocol),
    },
};

// Dashboard Routes
export const DASHBOARD_ROUTES = { 
    DASHBOARD: {
        id: 1,
        name: 'Dashboard',
        icon: Icons.home,
        url: DASHBOARD,
    },
    STORE_DASHBOARD: {
        id: 2,
        name: 'Dashboard',
        icon: Icons.home,
        url: '/',
    },
    STORES: {
        id: 3,
        name: 'Stores',
        icon: Icons.storePlus,
        url: '/dashboard/stores',
    },
    ORDERS: {
        id: 4,
        name: 'Orders',
        icon: Icons.shoppingBagFavorite,
        url: '/dashboard/orders',
    },
    STORE_ORDERS: {
        id: 5,
        name: 'Orders',
        icon: Icons.shoppingBagFavorite,
        url: '/orders',
    },
    CUSTOMERS: {
        id: 6,
        name: 'Customers',
        icon: Icons.usersAlt,
        url: '/customers',
    },
    STORE_CUSTOMERS: {
        id: 7,
        name: 'Customers',
        icon: Icons.usersAlt,
        url: '/customers',
    },
    SETTINGS: {
        id: 8,
        name: 'Settings',
        icon: Icons.cogs,
        url: '/settings',
    },
}

// Default dashboard menu items (most commonly used)
export const DEFAULT_DASHBOARD_MENUS = ['DASHBOARD', 'STORES', 'SETTINGS'];

// Helper function to get all dashboard menu items
export const getDashboardMenus = () => Object.values(DASHBOARD_ROUTES).map(menu => ({
  ...menu,
  icon: typeof menu.icon === 'function' ? React.createElement(menu.icon) : menu.icon,
}));

// Type for dashboard menu items with icon string key
export type DashboardMenuItemWithIcon = {
  id: number;
  name: string;
  icon: React.ReactNode;
  url: string;
};

// Helper function to get specific dashboard menu items with default fallback
// Supports both predefined keys and custom menu objects, with optional prefix to prepend to URLs
export const getDashboardMenusByKeys = (
    keys?: (keyof typeof DASHBOARD_ROUTES | typeof DASHBOARD_ROUTES[keyof typeof DASHBOARD_ROUTES])[],
    prefix?: string | number
): DashboardMenuItemWithIcon[] => {
    // If no keys provided, use defaults
    if (!keys || keys.length === 0) {
        return DEFAULT_DASHBOARD_MENUS.map(key => {
            const menu = DASHBOARD_ROUTES[key as keyof typeof DASHBOARD_ROUTES];
            return {
                ...menu,
                icon: typeof menu.icon === 'function' ? React.createElement(menu.icon) : menu.icon,
            } as DashboardMenuItemWithIcon;
        });
    }
    
    // Process keys and custom menu objects
    const menus = keys.map(item => {
        // If item is a string (predefined key), get from DASHBOARD_ROUTES
        if (typeof item === 'string') {
            const menu = DASHBOARD_ROUTES[item];
            return {
                ...menu,
                icon: typeof menu.icon === 'function' ? React.createElement(menu.icon) : menu.icon,
            } as DashboardMenuItemWithIcon;
        }
        // If item is an object (custom menu), ensure icon is rendered
        return {
            ...item,
            icon: typeof item.icon === 'function' ? React.createElement(item.icon) : item.icon,
        } as DashboardMenuItemWithIcon;
    });
    
    // If prefix is provided, prepend it to URLs
    if (prefix) {
        return menus.map(menu => {
            const prefixStr = prefix.toString();
            const menuUrl = menu.url.startsWith('/') ? menu.url.slice(1) : menu.url;
            const updatedUrl = prefixStr.endsWith('/') 
                ? `${prefixStr}${menuUrl}`
                : `${prefixStr}/${menuUrl}`;
                
            return {
                ...menu,
                url: updatedUrl
            };
        });
    }
    
    return menus;
};

// Helper function to get store-specific dashboard menus with dynamic store ID
export const getStoreDashboardMenus = (storeId: string | number) => {
    const storeMenus = getDashboardMenusByKeys(["STORE_DASHBOARD", "ORDERS", "CUSTOMERS", "SETTINGS"]);
    
    // Replace the dynamic store_id in URLs
    return storeMenus.map(menu => {
        const updatedUrl = menu.url.includes(':store_id') 
            ? menu.url.replace(':store_id', storeId.toString())
            : menu.url;
            
        return {
            ...menu,
            url: updatedUrl
        };
    });
};

// Helper function to build search parameters for API calls
export const buildSearchParams = (params: Record<string, any>): string => {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            searchParams.append(key, value.toString());
        }
    });
    
    return searchParams.toString();
};

// Helper function to get customer search URL with parameters
export const getCustomerSearchUrl = (
    storeId: string | number, 
    query?: string, 
    page?: number, 
    perPage?: number, 
    sort?: string
) => {
    const params = buildSearchParams({
        q: query,
        page: page?.toString(),
        'per-page': perPage?.toString(),
        sort
    });
    
    return API_ROUTES.CUSTOMERS.SEARCH(storeId, params);
};

// Helper function to get product search URL with parameters
export const getProductSearchUrl = (
    storeId: string | number, 
    query?: string
) => {
    const params = buildSearchParams({ q: query });
    return API_ROUTES.PRODUCTS.SEARCH(storeId, params);
};

// Helper function to get order search URL with parameters
export const getOrderSearchUrl = (
    storeId: string | number, 
    page?: number, 
    limit?: number, 
    search?: string, 
    sort?: string
) => {
    const params = buildSearchParams({
        page: page?.toString(),
        limit: limit?.toString(),
        search,
        sort
    });
    
    return `${API_ROUTES.ORDERS.BY_STORE(storeId)}${params ? `?${params}` : ''}`;
};