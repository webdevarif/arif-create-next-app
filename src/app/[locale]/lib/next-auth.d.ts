// types/next-auth.d.ts
import { type DefaultSession } from "next-auth";

export type ExtendedUser = DefaultSession["user"] & {
    id: string;
    name: string;
    username?: string;
    email?: string;
    phone?: string;
    role?: string;
    plan?: string;
    paymentStatus?: string;
    planLimits?: any;  // isTwoFactorEnabled: boolean;
    endDate?: string | null;
    isOauth: boolean;
    is_active?: boolean;
    is_superuser?: boolean;
};

declare module "next-auth" {
    interface Session {
        user: ExtendedUser;
    }

    interface User {
        id: string;
        name: string;
        username?: string;
        email?: string;
        phone?: string;
        role?: string;
        plan?: string;
        is_active?: boolean;
        is_superuser?: boolean;
    }

    interface JWT {
        is_active?: boolean;
        is_superuser?: boolean;
        plan?: string;
    }
}
