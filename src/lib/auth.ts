// auth.ts
import NextAuth from "next-auth";
import { PrismaAdapter } from '@auth/prisma-adapter';
import { ERROR, LOGIN } from "@/lib/routes";
import { db as database } from "@/lib/db";
import authConfig from "@/lib/auth.config";
import { AuthService } from "@/services/AuthService";
import { UserData } from "@/types/authTypes";

export const { auth, handlers, signIn, signOut } = NextAuth({
    pages: {
        error: ERROR,
        signIn: LOGIN,
    },
    events: {
        async linkAccount({ user, account }) {
            try {
                if (!user.id) return;
                await AuthService.create({} as UserData).verifyUser(parseInt(user.id));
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
                token.first_name = user.first_name;
                token.last_name = user.last_name;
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
                session.user.first_name = token.first_name as string;
                session.user.last_name = token.last_name as string;
                session.user.username = token.username as string;
                session.user.email = token.email as string;
                session.user.role = token.role as string;
                session.user.isOauth = token.isOauth as boolean;
                session.user.name = token.first_name as string;
            }

            return session;
        },
    },
    adapter: PrismaAdapter(database),
    session: { strategy: "jwt" },
    ...authConfig
});
 