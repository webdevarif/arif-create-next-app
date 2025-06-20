// authTypes.ts
import * as z from 'zod';


// Types
export interface UserData {
    id?: number;
    first_name: string;
    last_name?: string;
    username: string;
    email: string;
    phone?: string;
    password?: string;
    is_active?: boolean;
    is_superuser?: boolean;
    role?: string;
    plan?: string;
    created_at?: Date;
    updated_at?: Date;
}

export interface LoginCredentials {
    username: string;
    password: string;
}

export interface RegisterData {
    first_name: string;
    last_name?: string;
    username: string;
    email: string;
    password: string;
    phone?: string;
}

export interface AuthResult {
    success: boolean;
    message?: string;
    error?: string;
    user?: UserData;
    users?: UserData[];
    redirectUrl?: string;
}


// Constants
export const loginFormSchema = z.object({
    username: z.string().min(1,{
        message: "Username/Email is required"
    }),
    password: z.string().min(1, {
        message: "Password is required"
    }),
})

export type LoginFormSchemaType = z.infer<typeof loginFormSchema>;


// Register Form Schema
export const registerFormSchema = z.object({
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string().optional(),
    username: z.string().min(1, "Username is required"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters"),
    phone: z.string().min(1, "Phone number is required"),
}).refine((data) => data.password === data.confirmPassword, { 
    message: "Passwords do not match", 
    path: ["confirmPassword"] 
});

export type RegisterFormSchemaType = z.infer<typeof registerFormSchema>;