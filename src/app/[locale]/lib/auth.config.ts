// auth.config.ts
import Credentials from "next-auth/providers/credentials";
import { loginFormSchema } from "@/app/[locale]/types/schemas";
import Google from "next-auth/providers/google";
import { PasswordUtils } from "@/app/[locale]/lib/utils";
import { AuthService } from '@/app/[locale]/services/external';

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
                const validatedFields = loginFormSchema.safeParse(credentials);

                if (!validatedFields.success) {
                    // console.log("[NEXTAUTH] Invalid credentials format");
                    return null;
                }

                const { username, password } = validatedFields.data;
                
                try {
                    // Get user from database
                    let user = await AuthService.getUserByIdentifier(username);

                    if (!user) {
                        // User doesn't exist - this could be a registration attempt
                        // For now, we'll just return null (user not found)
                        // You can implement registration logic here if needed
                        // console.log("[NEXTAUTH] User not found:", username);
                        return null;
                    }

                    if (!(user as any).password) {
                        // console.log("[NEXTAUTH] User found but no password (OAuth user)");
                        return null;
                    }

                    // console.log("[NEXTAUTH] Found user:", user.username, "Password exists:", !!(user as any).password);
                    // console.log("[NEXTAUTH] User data from DB:", {
                    //     id: user.id,
                    //     name: user.name,
                    //     username: user.username,
                    //     email: user.email,
                    //     phone: user.phone,
                    //     image: user.image,
                    //     role: user.role,
                    //     plan: user.plan,
                    //     is_active: user.is_active,
                    //     is_superuser: user.is_superuser,
                    // });
                    // console.log("[NEXTAUTH] Input password length:", password.length);
                    // console.log("[NEXTAUTH] Stored password hash:", (user as any).password.substring(0, 20) + "...");

                    // Verify password using PasswordUtils
                    const passwordsMatch = await PasswordUtils.comparePassword(password, (user as any).password);

                    // console.log("[NEXTAUTH] Password match result:", passwordsMatch);

                    if (passwordsMatch) {
                        // console.log("[NEXTAUTH] Login successful for user:", user.username);
                       
                       // Check if user is active
                       if (!user.is_active) {
                           // console.log("[NEXTAUTH] User account is inactive:", user.username);
                           return null;
                       }
                       
                       // Check if email is verified
                       if (!user.emailVerified) {
                           // console.log("[NEXTAUTH] User email not verified:", user.username);
                           return null;
                       }
                       
                        const userData = {
                            id: user.id?.toString() || "",
                            name: user.name || "",
                            username: user.username,
                            email: user.email || undefined,
                            phone: user.phone,
                            image: user.image || undefined,
                            role: user.role,
                            is_active: user.is_active,
                            is_superuser: user.is_superuser ?? undefined,
                            plan: user.plan,
                            emailVerified: user.emailVerified,
                        };
                        
                        // console.log("[NEXTAUTH] Returning user data:", userData);
                        return userData;
                    }

                    // console.log("[NEXTAUTH] Password mismatch for user:", user.username);
                    return null;
                } catch (error) {
                    console.error("[NEXTAUTH] Error during authorization:", error);
                    return null;
                }
            },
        }),
    ],
};

export default authConfig;
