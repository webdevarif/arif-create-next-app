import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string;
  name: string;
  username: string;
  email?: string;
  phone?: string;
  role: string;
  isOauth: boolean;
  image?: string;
  plan?: string;
  is_active?: boolean;
  is_superuser?: boolean;
  emailVerified?: Date;
  phoneVerified?: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  error: string | null;
  lastActivity: number | null;
  sessionExpiry: number | null;
  permissions: string[];
  refreshToken: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  status: 'loading',
  error: null,
  lastActivity: null,
  sessionExpiry: null,
  permissions: [],
  refreshToken: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Set user data
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.status = action.payload ? 'authenticated' : 'unauthenticated';
      state.isLoading = false;
      
      if (action.payload) {
        state.lastActivity = Date.now();
        // Set session expiry to 24 hours from now
        state.sessionExpiry = Date.now() + (24 * 60 * 60 * 1000);
      }
    },

    // Set authentication status
    setAuthStatus: (state, action: PayloadAction<'loading' | 'authenticated' | 'unauthenticated'>) => {
      state.status = action.payload;
      state.isLoading = action.payload === 'loading';
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    // Set error
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Update user data
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },

    // Update user permissions
    setPermissions: (state, action: PayloadAction<string[]>) => {
      state.permissions = action.payload;
    },

    // Add permission
    addPermission: (state, action: PayloadAction<string>) => {
      if (!state.permissions.includes(action.payload)) {
        state.permissions.push(action.payload);
      }
    },

    // Remove permission
    removePermission: (state, action: PayloadAction<string>) => {
      state.permissions = state.permissions.filter(p => p !== action.payload);
    },



    // Update last activity
    updateLastActivity: (state) => {
      state.lastActivity = Date.now();
    },

    // Set session expiry
    setSessionExpiry: (state, action: PayloadAction<number>) => {
      state.sessionExpiry = action.payload;
    },

    // Set refresh token
    setRefreshToken: (state, action: PayloadAction<string | null>) => {
      state.refreshToken = action.payload;
    },

    // Logout
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.status = 'unauthenticated';
      state.isLoading = false;
      state.error = null;
      state.lastActivity = null;
      state.sessionExpiry = null;
      state.permissions = [];
      state.refreshToken = null;
    },

    // Clear error
    clearError: (state) => {
      state.error = null;
    },

    // Initialize auth state from session
    initializeAuth: (state, action: PayloadAction<{ user: User | null; status: string }>) => {
      state.user = action.payload.user;
      state.isAuthenticated = !!action.payload.user;
      state.status = action.payload.status as 'loading' | 'authenticated' | 'unauthenticated';
      state.isLoading = action.payload.status === 'loading';
      
      if (action.payload.user) {
        state.lastActivity = Date.now();
        state.sessionExpiry = Date.now() + (24 * 60 * 60 * 1000);
        
        // Set default permissions based on user role
        const defaultPermissions = getDefaultPermissions(action.payload.user.role);
        state.permissions = defaultPermissions;
      }
    },
  },
});

// Helper function to get default permissions based on user role
const getDefaultPermissions = (role: string): string[] => {
  const basePermissions = ['read:own_profile', 'update:own_profile'];
  
  switch (role.toLowerCase()) {
    case 'admin':
    case 'superuser':
      return [
        ...basePermissions,
        'read:all_stores',
        'write:all_stores',
        'delete:all_stores',
        'read:all_users',
        'write:all_users',
        'delete:all_users',
        'read:all_orders',
        'write:all_orders',
        'delete:all_orders',
        'manage:subscriptions',
        'manage:system_settings',
      ];
    case 'user':
      return [
        ...basePermissions,
        'read:own_stores',
        'write:own_stores',
        'delete:own_stores',
        'read:own_orders',
        'write:own_orders',
        'delete:own_orders',
        'manage:own_subscription',
      ];
    default:
      return basePermissions;
  }
};

export const {
  setUser,
  setAuthStatus,
  setLoading,
  setError,
  updateUser,
  setPermissions,
  addPermission,
  removePermission,
  updateLastActivity,
  setSessionExpiry,
  setRefreshToken,
  logout,
  clearError,
  initializeAuth,
} = authSlice.actions;

// Selectors
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectIsLoading = (state: { auth: AuthState }) => state.auth.isLoading;
export const selectAuthStatus = (state: { auth: AuthState }) => state.auth.status;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;
export const selectPermissions = (state: { auth: AuthState }) => state.auth.permissions;
export const selectLastActivity = (state: { auth: AuthState }) => state.auth.lastActivity;
export const selectSessionExpiry = (state: { auth: AuthState }) => state.auth.sessionExpiry;
export const selectRefreshToken = (state: { auth: AuthState }) => state.auth.refreshToken;

// Computed selectors
export const selectUserRole = (state: { auth: AuthState }) => state.auth.user?.role;
export const selectUserPlan = (state: { auth: AuthState }) => state.auth.user?.plan;
export const selectIsAdmin = (state: { auth: AuthState }) => 
  state.auth.user?.role === 'admin' || state.auth.user?.is_superuser;
export const selectIsSessionExpired = (state: { auth: AuthState }) => {
  const { sessionExpiry } = state.auth;
  return sessionExpiry ? Date.now() > sessionExpiry : false;
};

// Permission selector
export const selectHasPermission = (permission: string) => 
  (state: { auth: AuthState }) => state.auth.permissions.includes(permission);

export default authSlice.reducer; 