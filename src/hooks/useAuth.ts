import { useSession } from "next-auth/react";
import { ExtendedUser } from "@/lib/next-auth";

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
