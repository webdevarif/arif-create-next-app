// auth.ts
import NextAuth from "next-auth";
import { PrismaAdapter } from '@auth/prisma-adapter';
import { ERROR, LOGIN } from "@/lib/routes";
import { db } from "@/lib/db";
import { getRoleById, getUserById } from "@/data/user";
import bcrypt from 'bcryptjs';
import authConfig from "@/lib/auth.config";

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword);
};

export const { auth, handlers, signIn, signOut } = NextAuth({
    pages: {
        error: ERROR,
        signIn: LOGIN,
    },
    events: {
        async linkAccount({ user, account }) {
            try {
                if (!user.id) return;
                await db.user.update({
                    where: { id: parseInt(user.id) },
                    data: { emailVerified: new Date() },
                });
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
        async jwt({ token }) {
            if (!token.sub) {
                return token;
            }

            const existingUser = await getUserById(token.sub);

            if (!existingUser) {
                return token;
            }

            token.first_name = existingUser.first_name || "";
            token.username = existingUser.username || "";
            token.last_name = existingUser.last_name || "";
            token.email = existingUser.email || "";
            token.isOauth = !!existingUser;

            if (existingUser.roleId) {
                const existingRole = await getRoleById(existingUser.roleId.toString());
                token.role = existingRole?.handle || "";
            }

            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.sub as string;
                session.user.first_name = token.first_name as string;
                session.user.last_name = token.last_name as string;
                session.user.name = token.first_name as string;
                session.user.username = token.username as string;
                session.user.email = token.email as string;
                session.user.role = token.role as string;
                session.user.isOauth = token.isOauth as boolean;
            }

            return session;
        },
    },
    adapter: PrismaAdapter(db),
    session: { strategy: "jwt" },
    ...authConfig
});
 