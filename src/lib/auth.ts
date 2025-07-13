// auth.ts
import NextAuth from "next-auth";
import { PrismaAdapter } from '@auth/prisma-adapter';
import { ERROR, LOGIN } from "@/lib/routes";
import { db as database } from "@/lib/db";
import authConfig from "@/lib/auth.config";
import { CustomerService } from '@/services/main'; // adjust path as needed
import { AuthService } from '@/services/external';
import { SUBSCRIPTION_PLANS } from '@/lib/subscription-config';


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
                token.phone = user.phone;
                token.role = user.role;
                token.plan = user.plan; // <-- Add this line
                token.isOauth = account.provider !== 'credentials';
            }

            // Always fetch the latest plan if missing
            if (!token.plan && token.sub) {
                const dbUser = await AuthService.getUserById(Number(token.sub));
                if (dbUser) {
                    token.plan = dbUser.plan ?? 'FREE';
                }
            }

            // If phone is missing, fetch from DB (for session refresh, etc)
            if (!token.phone && token.sub) {
                const dbUser = await CustomerService.getUserPhoneById(Number(token.sub));
                if (dbUser) {
                    token.phone = dbUser.phone;
                }
            }

            return token;
        },
        async session({ session, token }) {
            // Always fetch the latest user data from the database
            if (token && session.user) {
                const userId = token.sub ? Number(token.sub) : undefined;
                if (userId) {
                    const dbUser = await AuthService.getUserById(userId);
                    if (dbUser) {
                        session.user.id = String(dbUser.id);
                        session.user.name = dbUser.name ?? '';
                        session.user.username = dbUser.username ?? '';
                        session.user.email = dbUser.email ?? '';
                        session.user.phone = dbUser.phone ?? '';
                        session.user.role = dbUser.role ?? '';
                        session.user.isOauth = token.isOauth as boolean;
                        session.user.plan = typeof dbUser.plan === 'string' ? dbUser.plan : 'FREE';
                        // Attach plan limits
                        const planLimits = SUBSCRIPTION_PLANS.find(plan => plan.handle === session.user.plan);
                        if (planLimits) {
                          (session.user as any).planLimits = planLimits;
                        }
                    }
                }
            }
            return session;
        },
    },
    adapter: PrismaAdapter(database),
    session: { strategy: "jwt" },
    ...authConfig
});
 