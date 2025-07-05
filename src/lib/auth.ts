// auth.ts
import NextAuth from "next-auth";
import { PrismaAdapter } from '@auth/prisma-adapter';
import { ERROR, LOGIN } from "@/lib/routes";
import { db as database } from "@/lib/db";
import authConfig from "@/lib/auth.config";

export const { auth, handlers, signIn, signOut } = NextAuth({
    pages: {
        error: ERROR,
        signIn: LOGIN,
    },
    events: {
        async linkAccount({ user, account }) {
            try {
                if (!user.id) return;
                // TODO: Implement user verification logic if needed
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
                token.username = user.username;
                token.email = user.email;
                token.role = user.role;
                token.isOauth = account.provider !== 'credentials';
            }
            return token;
        },
        async session({ session, token }) {
            // Populate the session from the token
            if (token && session.user) {
                session.user.id = token.sub as string;
                session.user.name = token.name as string;
                session.user.username = token.username as string;
                session.user.email = token.email as string;
                session.user.role = token.role as string;
                session.user.isOauth = token.isOauth as boolean;
            }

            return session;
        },
    },
    adapter: PrismaAdapter(database),
    session: { strategy: "jwt" },
    ...authConfig
});
 