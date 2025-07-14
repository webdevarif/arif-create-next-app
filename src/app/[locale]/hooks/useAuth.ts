import { useSession, signIn } from "next-auth/react";
import { ExtendedUser } from "@/app/[locale]/lib/next-auth";
import { LoginFormSchemaType } from "@/app/[locale]/types";
import { useState } from 'react';
import { RegisterFormSchemaType } from '@/app/[locale]/types';
import { loginAction, registerAction } from '@/app/[locale]/actions/authActions';

// Hook to get current authenticated user
export function useCurrentUser(): ExtendedUser | null {
  const { data: session } = useSession();
  const user = session?.user;
  if (user && typeof user.id === 'string') {
    return user as ExtendedUser;
  }
  return null;
}

// Hook to get authentication state and user data
export function useAuth() {
  const { data: session, status } = useSession();
  
  return {
    user: session?.user || null,
    isAuthenticated: !!session?.user,
    isLoading: status === 'loading',
    status,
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

  const register = async (data: RegisterFormSchemaType) => {
    setIsLoading(true);
    setError(null);

    try {
      // Use server action for registration
      const result = await registerAction(data);

      if (!result.success) {
        setError(result.error || 'Registration failed');
        return { success: false, error: result.error };
      }

      return result;
    } catch (error: any) {
      console.error('[useRegistration] Registration error:', error);
      setError('Registration failed. Please try again.');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    register,
    isLoading,
    error,
    clearError: () => setError(null),
  };
};
