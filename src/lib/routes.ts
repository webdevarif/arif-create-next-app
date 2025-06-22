import { Icons } from "@/components/common/icons";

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

// Dashboard Routes
export const DASHBOARD_ROUTES = { 
    DASHBOARD: {
        id: 1,
        name: 'Dashboard',
        icon: Icons.dashboard,
        url: DASHBOARD,
    },
    STORE_DASHBOARD: {
        id: 2,
        name: 'Dashboard',
        icon: Icons.dashboard,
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
        url: '/dashboard/customers',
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
        url: '/dashboard/settings',
    },
}

// Default dashboard menu items (most commonly used)
export const DEFAULT_DASHBOARD_MENUS = ['DASHBOARD', 'STORES', 'SETTINGS'];

// Helper function to get all dashboard menu items
export const getDashboardMenus = () => Object.values(DASHBOARD_ROUTES);

// Helper function to get specific dashboard menu items with default fallback
// Supports both predefined keys and custom menu objects, with optional prefix to prepend to URLs
export const getDashboardMenusByKeys = (
    keys?: (keyof typeof DASHBOARD_ROUTES | typeof DASHBOARD_ROUTES[keyof typeof DASHBOARD_ROUTES])[],
    prefix?: string | number
): typeof DASHBOARD_ROUTES[keyof typeof DASHBOARD_ROUTES][] => {
    // If no keys provided, use defaults
    if (!keys || keys.length === 0) {
        return DEFAULT_DASHBOARD_MENUS.map(key => DASHBOARD_ROUTES[key as keyof typeof DASHBOARD_ROUTES]);
    }
    
    // Process keys and custom menu objects
    const menus = keys.map(item => {
        // If item is a string (predefined key), get from DASHBOARD_ROUTES
        if (typeof item === 'string') {
            return DASHBOARD_ROUTES[item];
        }
        // If item is an object (custom menu), return as is
        return item;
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