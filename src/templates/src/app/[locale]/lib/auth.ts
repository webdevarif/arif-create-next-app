// auth.ts
import NextAuth from "next-auth";
import { PrismaAdapter } from '@auth/prisma-adapter';
import { ERROR, LOGIN } from "@/app/[locale]/lib/routes";
import { db as database } from "@/app/[locale]/lib/db";
import authConfig from "@/app/[locale]/lib/auth.config";

export const { auth, handlers, signIn, signOut } = NextAuth({
    pages: {
        error: ERROR,
        signIn: LOGIN,
        verifyRequest: '/verify-email',
    },
    events: {
        async linkAccount({ user, account }) {
            try {
                if (!user.id) return;
                console.log("Account linked for user:", user.id);
            } catch (error) {
                console.error("Error linking account:", error);
            }
        }
    },
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider !== "credentials") {
                return true;
            }
            
            if (!user?.id) {
                return false;
            }

            return true;
        },
        async jwt({ token, user, account }) {
            // On initial sign in, populate the token with user data
            if (account && user) {
                token.name = user.name;
                token.username = (user as any).username;
                token.email = user.email;
                token.phone = (user as any).phone;
                token.image = user.image;
                token.role = (user as any).role;
                token.isOauth = account.provider !== 'credentials';
                token.is_active = (user as any).is_active;
                token.is_superuser = (user as any).is_superuser;
                token.plan = (user as any).plan;
                token.emailVerified = (user as any).emailVerified;
            }
            
            return token;
        },
        async session({ session, token }) {
            // Set basic user data from token
            if (token && session.user) {
                session.user.id = String(token.sub ?? '');
                session.user.name = String(token.name ?? '');
                (session.user as any).username = String(token.username ?? '');
                session.user.email = String(token.email ?? '');
                (session.user as any).phone = (token.phone as string) || undefined;
                session.user.image = (token.image as string) || undefined;
                (session.user as any).role = String(token.role ?? '');
                (session.user as any).isOauth = Boolean(token.isOauth);
                (session.user as any).is_active = Boolean(token.is_active);
                (session.user as any).is_superuser = Boolean(token.is_superuser);
                (session.user as any).plan = String(token.plan ?? 'FREE');
                (session.user as any).emailVerified = (token.emailVerified as Date) || null;
            }
            return session;
        },
    },
    adapter: PrismaAdapter(database),
    session: { strategy: "jwt" },
    ...authConfig
});
