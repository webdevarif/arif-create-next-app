import { Icons } from "@/components/icons";
import React from 'react';
import { getCourierApiConfig } from '@/app/[locale]/lib/utils';

// Base routes
export const LOGIN = "/login";
export const REGISTER = "/register";
export const ERROR = "/error";
export const ROOT = "/";
export const DASHBOARD = "/dashboard";
export const MANAGEMENT = "/management";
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
    MANAGEMENT,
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
        CHECK_CONNECTION: (storeId: string | number) => `${API_STORES}/${storeId}/check-connection`,
        SETTINGS: (storeId: string | number) => `${API_STORES}/${storeId}/settings`,
        DASHBOARD: (storeId: string | number) => `${API_STORES}/${storeId}/dashboard`,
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

    // Store blacklist routes
    BLACKLIST: {
        BY_STORE: (storeId: string | number) => `${API_STORES}/${storeId}/blacklist`,
        SEARCH: (storeId: string | number, params?: string) => 
            `${API_STORES}/${storeId}/blacklist${params ? `?${params}` : ''}`,
        BULK_ACTIONS: (storeId: string | number) => `${API_STORES}/${storeId}/blacklist/bulk-actions`,
        BY_PHONE: (storeId: string | number, phone: string) => 
            `${API_STORES}/${storeId}/blacklist/${encodeURIComponent(phone)}`,
    },

    // Store abandoned cart routes
    ABANDONED_CART: {
        BY_STORE: (storeId: string | number) => `${API_STORES}/${storeId}/abandoned-cart`,
        SEARCH: (storeId: string | number, params?: string) => 
            `${API_STORES}/${storeId}/abandoned-cart${params ? `?${params}` : ''}`,
        BULK_ACTIONS: (storeId: string | number) => `${API_STORES}/${storeId}/abandoned-cart/bulk-actions`,
    },

    // Store orders routes
    ORDERS: {
        BY_STORE: (storeId: string | number) => `${API_STORES}/${storeId}/orders`,
        BY_ID: (storeId: string | number, orderId: string | number) => `${API_STORES}/${storeId}/orders/${orderId}`,
        BULK_ACTIONS: (storeId: string | number) => `${API_STORES}/${storeId}/orders/bulk-actions`,
        COURIER: `${API_STORES}/orders/courier`,
        COURIER_BY_ID: (orderId: string | number) => `${API_STORES}/orders/${orderId}/courier`,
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
        CHAT: (storeId: string | number) => `${API_STORES}/${storeId}/ai/chat`,
    },

    // Global dashboard routes
    GLOBAL_DASHBOARD: {
        BASE: `${API_BASE}/dashboard/global`,
    },

};

// AI Chat Routes
export const AI_ROUTES = {
  CHAT: (storeId: number) => `/api/stores/${storeId}/ai/chat`,
  WIDGET: (storeId: number, storeUrl: string, theme = 'light', position = 'bottom-right', language = 'en') => 
    `/api/chat-widget?store_id=${storeId}&store_url=${encodeURIComponent(storeUrl)}&theme=${theme}&position=${position}&lang=${language}`,
  DEMO: '/demo/chat-widget',
} as const;

// Frontend Routes
export const FRONTEND_ROUTES = {
    HOME: ROOT,
    ABOUT_US: '/about-us',
    WORDPRESS_PLUGINS: '/wordpress-plugins',
    PRICING: '/pricing',
    FEATURES: '/features',
    CONTACT: '/contact',
    LOGIN: '/login',
    REGISTER: '/register',
}

// Dashboard Routes with translation keys
export const DASHBOARD_ROUTES = { 
    DASHBOARD: {
        id: 1,
        nameKey: 'Menu.dashboard',
        icon: Icons.home,
        url: DASHBOARD,
    },
    STORE_DASHBOARD: {
        id: 2,
        nameKey: 'Menu.dashboard',
        icon: Icons.home,
        url: '/dashboard',
    },
    STORES: {
        id: 3,
        nameKey: 'Menu.stores',
        icon: Icons.storePlus,
        url: '/dashboard/stores',
    },
    ORDERS: {
        id: 4,
        nameKey: 'Menu.orders',
        icon: Icons.shoppingBagFavorite,
        url: '/dashboard/orders',
    },
    STORE_ORDERS: {
        id: 5,
        nameKey: 'Menu.orders',
        icon: Icons.shoppingBagFavorite,
        url: '/orders',
    },
    CUSTOMERS: {
        id: 6,
        nameKey: 'Menu.customers',
        icon: Icons.usersAlt,
        url: 'dashboard/customers',
    },
    STORE_CUSTOMERS: {
        id: 7,
        nameKey: 'Menu.customers',
        icon: Icons.usersAlt,
        url: '/customers',
    },
    STORE_BLACKLIST: {
        id: 8,
        nameKey: 'Menu.blacklist',
        icon: Icons.shieldUser,
        url: '/blacklists',
    },
    STORE_ABANDONED: {
        id: 9,
        nameKey: 'Menu.abandoned',
        icon: Icons.abandoned,
        url: '/abandoned',
    },
    STORE_FRAUD_CHECK: {
        id: 10,
        nameKey: 'Menu.fraudCheck',
        icon: Icons.shield,
        url: '/fraud-check',
    },
    STORE_AI_CHAT: {
        id: 12,
        nameKey: 'Menu.aiChat',
        icon: Icons.ai,
        url: '/ai-chat',
    },
    STORE_SETTINGS: {
        id: 13,
        nameKey: 'Menu.settings',
        icon: Icons.cogs,
        url: '/settings',
    },
    SETTINGS: {
        id: 11,
        nameKey: 'Menu.settings',
        icon: Icons.cogs,
        url: '/dashboard/settings',
    },
}

// Default dashboard menu items (most commonly used)
export const DEFAULT_DASHBOARD_MENUS = ['DASHBOARD', 'STORES', 'SETTINGS'];

// Type for dashboard menu items with translation support
export type DashboardMenuItemWithIcon = {
  id: number;
  name: string;
  nameKey: string;
  icon: React.ReactNode;
  url: string;
};

// Helper function to get all dashboard menu items with translations
export const getDashboardMenus = (t: (key: string) => string) => Object.values(DASHBOARD_ROUTES).map(menu => ({
  ...menu,
  name: t(menu.nameKey),
  icon: typeof menu.icon === 'function' ? React.createElement(menu.icon) : menu.icon,
}));

// Helper function to get specific dashboard menu items with default fallback and translations
// Supports both predefined keys and custom menu objects, with optional prefix to prepend to URLs
export const getDashboardMenusByKeys = (
    t: (key: string) => string,
    keys?: (keyof typeof DASHBOARD_ROUTES | typeof DASHBOARD_ROUTES[keyof typeof DASHBOARD_ROUTES])[],
    prefix?: string | number
): DashboardMenuItemWithIcon[] => {
    // If no keys provided, use defaults
    if (!keys || keys.length === 0) {
        return DEFAULT_DASHBOARD_MENUS.map(key => {
            const menu = DASHBOARD_ROUTES[key as keyof typeof DASHBOARD_ROUTES];
            return {
                ...menu,
                name: t(menu.nameKey),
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
                name: t(menu.nameKey),
                icon: typeof menu.icon === 'function' ? React.createElement(menu.icon) : menu.icon,
            } as DashboardMenuItemWithIcon;
        }
        // If item is an object (custom menu), ensure icon is rendered and name is translated
        return {
            ...item,
            name: item.nameKey ? t(item.nameKey) : (item as any).name || '',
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

// Helper function to get store-specific dashboard menus with dynamic store ID and translations
export const getStoreDashboardMenus = (t: (key: string) => string, storeId: string | number) => {
    const storeMenus = getDashboardMenusByKeys(t, ["STORE_DASHBOARD", "ORDERS", "CUSTOMERS", "STORE_BLACKLIST", "STORE_ABANDONED", "STORE_FRAUD_CHECK", "SETTINGS"]);
    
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

// Helper function to get blacklist search URL with parameters
export const getBlacklistSearchUrl = (
    storeId: string | number, 
    query?: string, 
    page?: number, 
    perPage?: number, 
    sort?: string
) => {
    const params = buildSearchParams({
        search: query,
        page: page?.toString(),
        limit: perPage?.toString(),
        sort
    });
    
    return API_ROUTES.BLACKLIST.SEARCH(storeId, params);
};