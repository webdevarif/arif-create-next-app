import { useSession, signIn, signOut } from "next-auth/react";
import { ExtendedUser } from "@/app/[locale]/lib/next-auth";
import { LoginFormSchemaType } from "@/app/[locale]/types";
import { useState, useEffect } from 'react';
import { RegisterFormSchemaType } from '@/app/[locale]/types';
import { loginAction, registerAction } from '@/app/[locale]/actions/authActions';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import {
  setUser,
  setAuthStatus,
  setLoading,
  setError,
  updateUser,
  logout,
  clearError,
  initializeAuth,
  selectUser,
  selectIsAuthenticated,
  selectIsLoading,
  selectAuthStatus,
  selectAuthError,
  selectPermissions,
  selectUserRole,
  selectUserPlan,
  selectIsAdmin,
  selectIsSessionExpired,
  selectHasPermission,
  User,
} from '@/store/authSlice';
import { fetchSubscriptionData } from '@/store/subscriptionSlice';

// Hook to get current authenticated user (Next-Auth + Redux)
export function useCurrentUser(): ExtendedUser | null {
  const { data: session } = useSession();
  const reduxUser = useSelector(selectUser);
  
  // Prefer Redux user data, fallback to session
  if (reduxUser) {
    return reduxUser as ExtendedUser;
  }
  
  const user = session?.user;
  if (user && typeof user.id === 'string') {
    return user as ExtendedUser;
  }
  return null;
}

// Enhanced auth hook with Redux integration
export function useAuth() {
  const { data: session, status } = useSession();
  const dispatch = useDispatch<AppDispatch>();
  
  // Redux selectors
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isLoading = useSelector(selectIsLoading);
  const authStatus = useSelector(selectAuthStatus);
  const error = useSelector(selectAuthError);
  const permissions = useSelector(selectPermissions);
  const userRole = useSelector(selectUserRole);
  const userPlan = useSelector(selectUserPlan);
  const isAdmin = useSelector(selectIsAdmin);
  const isSessionExpired = useSelector(selectIsSessionExpired);
  
  // Sync Next-Auth session with Redux and fetch subscription data
  useEffect(() => {
    if (status === 'loading') {
      dispatch(setAuthStatus('loading'));
      return;
    }
    
    if (status === 'authenticated' && session?.user) {
      console.log('[useAuth] User authenticated, initializing auth state...');
      
      const userData: User = {
        id: session.user.id || '',
        name: session.user.name || '',
        username: session.user.username || '',
        email: session.user.email || undefined,
        phone: (session.user as any).phone || undefined,
        role: (session.user as any).role || 'user',
        isOauth: (session.user as any).isOauth || false,
        image: session.user.image || undefined,
        plan: (session.user as any).plan || 'FREE',
        is_active: (session.user as any).is_active,
        is_superuser: (session.user as any).is_superuser,
        emailVerified: (session.user as any).emailVerified,
        phoneVerified: (session.user as any).phoneVerified,
      };
      
      dispatch(initializeAuth({
        user: userData,
        status: 'authenticated'
      }));

      // Fetch subscription data when user is authenticated
      console.log('[useAuth] Dispatching fetchSubscriptionData...');
      dispatch(fetchSubscriptionData())
        .then((result) => {
          console.log('[useAuth] fetchSubscriptionData result:', result);
        })
        .catch((error) => {
          console.error('[useAuth] fetchSubscriptionData error:', error);
        });
    } else if (status === 'unauthenticated') {
      console.log('[useAuth] User unauthenticated, clearing auth state...');
      dispatch(initializeAuth({
        user: null,
        status: 'unauthenticated'
      }));
    }
  }, [session, status, dispatch]);

  // Permission check helper
  const hasPermission = (permission: string): boolean => {
    return permissions.includes(permission);
  };

  // Enhanced logout with Redux cleanup
  const enhancedSignOut = async (callbackUrl?: string) => {
    try {
      await signOut({ callbackUrl });
      dispatch(logout());
    } catch (error) {
      console.error('Logout error:', error);
      dispatch(setError('Logout failed'));
    }
  };

  return {
    // User data
    user,
    isAuthenticated,
    isLoading,
    status: authStatus,
    error,
    
    // Permissions and roles
    permissions,
    userRole,
    userPlan,
    isAdmin,
    isSessionExpired,
    hasPermission,
    
    // Actions
    signOut: enhancedSignOut,
    clearError: () => dispatch(clearError()),
    updateUser: (updates: Partial<User>) => dispatch(updateUser(updates)),
  };
}

// Client-side login function using server actions
export async function login(
  credentials: LoginFormSchemaType,
  callbackUrl?: string
): Promise<{
  success: boolean;
  error?: string;
  message?: string;
  redirectUrl?: string;
}> {
  try {
    // Use server action for login validation
    const result = await loginAction(credentials);

    if (!result.success) {
      return {
        success: false,
        error: result.error || 'Login failed'
      };
    }

    // If login successful, sign in with NextAuth
    const signInResult = await signIn('credentials', {
      username: credentials.username,
      password: credentials.password,
      redirect: false,
    });

    if (signInResult?.error) {
      return {
        success: false,
        error: 'Session creation failed. Please try again.'
      };
    }

    return {
      success: true,
      message: 'Login successful!',
      redirectUrl: callbackUrl || '/dashboard'
    };

  } catch (error) {
    console.error('[LOGIN] Error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred during login.'
    };
  }
}

export const useRegistration = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useDispatch<AppDispatch>();

  const register = async (data: RegisterFormSchemaType) => {
    setIsLoading(true);
    setError(null);

    try {
      // Use server action for registration
      const result = await registerAction(data);

      if (!result.success) {
        const errorMsg = result.error || 'Registration failed';
        setError(errorMsg);
        return { success: false, error: result.error };
      }

      return result;
    } catch (error: any) {
      console.error('[useRegistration] Registration error:', error);
      const errorMsg = 'Registration failed. Please try again.';
      setError(errorMsg);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    register,
    isLoading,
    error,
    clearError: () => {
      setError(null);
    },
  };
};

// Hook for checking specific permissions
export const usePermission = (permission: string) => {
  const hasPermission = useSelector(selectHasPermission(permission));
  return hasPermission;
};

// Hook for admin-only features
export const useAdmin = () => {
  const isAdmin = useSelector(selectIsAdmin);
  const hasPermission = useSelector(selectHasPermission('manage:system_settings'));
  return { isAdmin, hasPermission };
};
