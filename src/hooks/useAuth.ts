import { useSession, signIn } from "next-auth/react";
import { ExtendedUser } from "@/lib/next-auth";
import { LoginFormSchemaType } from "@/types";
import { useState } from 'react';
import { RegisterFormSchemaType } from '@/types';

// Hook to get current authenticated user
export function useCurrentUser(): ExtendedUser | null {
  const { data: session } = useSession();
  return session?.user || null;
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

// Client-side login function using NextAuth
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
    const result = await signIn('credentials', {
      username: credentials.username,
      password: credentials.password,
      redirect: false,
    });

    if (result?.error) {
      return {
        success: false,
        error: result.error === 'CredentialsSignin' 
          ? 'Invalid username or password' 
          : result.error
      };
    }

    if (result?.ok) {
      return {
        success: true,
        message: 'Login successful!',
        redirectUrl: callbackUrl || '/dashboard'
      };
    }

    return {
      success: false,
      error: 'Login failed. Please try again.'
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
      // Use the existing API route for registration
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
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
