// auth.config.ts
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PasswordUtils } from "@/app/[locale]/lib/utils";
import { db } from "@/app/[locale]/lib/db";

const authConfig = {
    providers: [
        Google({
            clientId: process.env.AUTH_GOOGLE_ID as string,
            clientSecret: process.env.AUTH_GOOGLE_SECRET as string,
            async profile(profile) {
                const username = profile.email?.split('@')[0];
                
                return {
                    id: profile.sub,
                    name: profile.name,
                    email: profile.email,
                    image: profile.picture,
                    username,
                };
            },
        }),
        Credentials({
            async authorize(credentials) {
                if (!credentials?.username || !credentials?.password) {
                    return null;
                }

                const { username, password } = credentials as { username: string; password: string };
                
                try {
                    // Get user from database
                    const user = await db.user.findFirst({
                        where: {
                            OR: [
                                { email: username },
                                { username: username },
                                { phone: username }
                            ]
                        }
                    });

                    if (!user || !user.password) {
                        return null;
                    }

                    // Verify password
                    const passwordsMatch = await PasswordUtils.comparePassword(password, user.password);

                    if (passwordsMatch && user.is_active) {
                        return {
                            id: user.id.toString(),
                            name: user.name,
                            username: user.username,
                            email: user.email,
                            phone: user.phone,
                            image: user.image,
                            role: user.role,
                            is_active: user.is_active,
                            is_superuser: user.is_superuser,
                            plan: user.plan,
                            emailVerified: user.emailVerified,
                        };
                    }

                    return null;
                } catch (error) {
                    console.error("Error during authorization:", error);
                    return null;
                }
            },
        }),
    ],
};

export default authConfig;
