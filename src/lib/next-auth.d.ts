// types/next-auth.d.ts
import { type DefaultSession } from "next-auth";

export type ExtendedUser = DefaultSession["user"] & {
    id: string;
    name: string;
    username?: string;
    email?: string;
    role?: string;
    // isTwoFactorEnabled: boolean;
    isOauth: boolean;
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
        role?: string;
    }
}
