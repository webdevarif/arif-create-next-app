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
    STORES: {
        id: 2,
        name: 'Stores',
        icon: Icons.storePlus,
        url: '/dashboard/stores',
    },
    ORDERS: {
        id: 3,
        name: 'Orders',
        icon: Icons.dashboard, // Using dashboard icon as placeholder for orders
        url: '/dashboard/orders',
    },
    CUSTOMERS: {
        id: 4,
        name: 'Customers',
        icon: Icons.usersAlt,
        url: '/dashboard/customers',
    },
    SETTINGS: {
        id: 5,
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
export const getDashboardMenusByKeys = (keys?: (keyof typeof DASHBOARD_ROUTES)[]): typeof DASHBOARD_ROUTES[keyof typeof DASHBOARD_ROUTES][] => {
    // If no keys provided, use defaults
    if (!keys || keys.length === 0) {
        return DEFAULT_DASHBOARD_MENUS.map(key => DASHBOARD_ROUTES[key as keyof typeof DASHBOARD_ROUTES]);
    }
    
    // Return specific keys
    return keys.map(key => DASHBOARD_ROUTES[key]);
};