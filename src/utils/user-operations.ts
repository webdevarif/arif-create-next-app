"use server";

/**
 * User Operations - OOP Style
 * Simple user authentication operations
 */

import { db as database } from '@/lib/db';
import { AuthService } from '@/services/AuthService';
import { AuthResult, LoginCredentials, RegisterData, UserData } from '@/types/authTypes';
import bcrypt from 'bcryptjs';


/**
 * UserOperations Class - Main operations
 */
  /**
   * Register a new user
   */
export async function register(data: RegisterData): Promise<AuthResult> {
try {
    // Check if user already exists
    const existingUser = await AuthService.create(data).userExists(data.email || "", data.username || "", data.phone || "");

    if (existingUser) {
    if (existingUser.email === data.email) {
        return {
        success: false,
        error: "Email already in use!"
        };
    } else if (existingUser.username === data.username) {
        return {
        success: false,
        error: "Username already in use!"
        };
    } else if (existingUser.phone === data.phone) {
        return {
        success: false,
        error: "Phone number already in use!"
        };
    }
    }

    // Create user
    const newUser = await AuthService.create(data).createUser(data);

    return {
    success: true,
    message: "User registered successfully!",
    user: AuthService.fromDatabase(newUser).toPublicFormat()
    };

} catch (error) {
    console.error("[USER_OPERATIONS] Registration error:", error);
    return {
    success: false,
    error: "Registration failed. Please try again."
    };
}
}

/**
 * Login user with NextAuth integration
 */
export async function login(credentials: LoginCredentials, callbackUrl?: string): Promise<AuthResult> {
try {
    const { signIn } = await import('@/lib/auth');
    const { DEFAULT_LOGIN_REDIRECT } = await import('@/lib/routes');
    
    const result = await signIn("credentials", {
        username: credentials.username,
        password: credentials.password,
        redirect: false, // Don't redirect automatically
    });

    // Note: `signIn` with `redirect: false` doesn't return a detailed object here.
    // It throws an error on failure, which is caught below.
    // On success, it doesn't return anything, but sets the session cookie.
    // We can assume success if no error is thrown.
    
    return {
        success: true,
        message: "Login successful!",
        redirectUrl: callbackUrl || DEFAULT_LOGIN_REDIRECT
    };

} catch (error) {
    console.error("[USER_OPERATIONS] Login error:", error);
    
    // Handle NextAuth's CredentialsSignin error
    const { AuthError } = await import('next-auth');
    if (error instanceof AuthError && error.type === "CredentialsSignin") {
        return {
            success: false,
            error: "Invalid credentials!"
        };
    }

    // For other errors
    return {
        success: false,
        error: "Login failed. Please try again."
    };
}
}


/**
 * Update user profile
 */
export async function updateUser(id: number, data: Partial<UserData>): Promise<AuthResult> {
try {
    const updatedUser = await database.user.update({
    where: { id },
    data: {
        ...data,
        updated_at: new Date()
    }
    });

    const user = AuthService.fromDatabase(updatedUser);

    return {
    success: true,
    message: "User updated successfully!",
    user: user.toPublicFormat()
    };

} catch (error) {
    console.error("[USER_OPERATIONS] Update user error:", error);
    return {
    success: false,
    error: "Failed to update user."
    };
}
}

/**
 * Delete user
 */
export async function deleteUser(id: number): Promise<AuthResult> {
try {
    await database.user.delete({
    where: { id }
    });

    return {
    success: true,
    message: "User deleted successfully!"
    };

} catch (error) {
    console.error("[USER_OPERATIONS] Delete user error:", error);
    return {
    success: false,
    error: "Failed to delete user."
    };
}
}

/**
 * Change user password
 */
export async function changePassword(id: number, currentPassword: string, newPassword: string): Promise<AuthResult> {
try {
    // Get user with password
    const user = await database.user.findUnique({
    where: { id }
    });

    if (!user || !user.password) {
    return {
        success: false,
        error: "User not found!"
    };
    }

    // Verify current password
    const passwordsMatch = await bcrypt.compare(currentPassword, user.password);
    
    if (!passwordsMatch) {
    return {
        success: false,
        error: "Current password is incorrect!"
    };
    }

    // Hash new password
    const hashedNewPassword = await AuthService.create({} as UserData).hashPassword(newPassword);

    // Update password
    await database.user.update({
    where: { id },
    data: {
        password: hashedNewPassword,
        updated_at: new Date()
    }
    });

    return {
    success: true,
    message: "Password changed successfully!"
    };

} catch (error) {
    console.error("[USER_OPERATIONS] Change password error:", error);
    return {
    success: false,
    error: "Failed to change password."
    };
}
}

/**
 * Get all users (for admin)
 */
export async function getAllUsers(): Promise<AuthResult> {
    try {
        const users = await database.user.findMany({
        orderBy: { created_at: 'desc' }
        });

        const userInstances = users.map(user => AuthService.fromDatabase(user).toPublicFormat());

        return {
        success: true,
        message: "Users retrieved successfully!",
        users: userInstances
        };

    } catch (error) {
        console.error("[USER_OPERATIONS] Get all users error:", error);
        return {
        success: false,
        error: "Failed to get users."
        };
    }
}

// Register user
export async function registerUser(data: RegisterData): Promise<AuthResult> {
    return await register(data);
}

// Login user
export async function loginUser(credentials: LoginCredentials, callbackUrl?: string): Promise<AuthResult> {
    return await login(credentials, callbackUrl);
}