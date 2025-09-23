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
    "/management",
];

// Frontend Routes
export const FRONTEND_ROUTES = {
    HOME: ROOT,
    ABOUT_US: '/about-us',
    PRICING: '/pricing',
    FEATURES: '/features',
    CONTACT: '/contact',
    LOGIN: '/login',
    REGISTER: '/register',
}