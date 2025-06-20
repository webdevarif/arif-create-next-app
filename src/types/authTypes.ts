// authTypes.ts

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