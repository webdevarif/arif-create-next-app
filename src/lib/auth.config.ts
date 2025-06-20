// auth.config.ts
import Credentials from "next-auth/providers/credentials";
import { formSchema } from "@/components/auth/form-login/constant";
import { AuthService } from "@/services/AuthService";
import Google from "next-auth/providers/google";
import { UserData } from "@/types/authTypes";

const authConfig = {
    providers: [
        Google({
            clientId: process.env.AUTH_GOOGLE_ID as string,
            clientSecret: process.env.AUTH_GOOGLE_SECRET as string,
            async profile(profile) {
                const username = profile.email?.split('@')[0];

                return {
                    id: profile.sub,
                    first_name: profile.given_name,
                    last_name: profile.family_name,
                    email: profile.email,
                    image: profile.picture,
                    username,
                };
            },
        }),
        Credentials({
            async authorize(credentials) {
                const validatedFields = formSchema.safeParse(credentials);

                if (!validatedFields.success) {
                    console.log("[NEXTAUTH] Invalid credentials format");
                    return null;
                }

                const { username, password } = validatedFields.data;
                
                try {
                    // Use AuthService to get user
                    const user = await AuthService.create({} as UserData).getUserByUsernameOrEmail(username);

                    if (!user || !user.password) {
                        console.log("[NEXTAUTH] User not found or no password");
                        return null;
                    }

                    console.log("[NEXTAUTH] Found user:", user.username, "Password exists:", !!user.password);
                    console.log("[NEXTAUTH] Input password length:", password.length);
                    console.log("[NEXTAUTH] Stored password hash:", user.password.substring(0, 20) + "...");

                    // Verify password using AuthService
                    const passwordsMatch = await AuthService.create({} as UserData).comparePassword(password, user.password);

                    console.log("[NEXTAUTH] Password match result:", passwordsMatch);

                    if (passwordsMatch) {
                        console.log("[NEXTAUTH] Login successful for user:", user.username);
                        return {
                            id: user.id.toString(),
                            first_name: user.first_name || "",
                            last_name: user.last_name || "",
                            username: user.username,
                            email: user.email,
                            role: user.role,
                            is_active: user.is_active,
                            is_superuser: user.is_superuser,
                        };
                    }

                    console.log("[NEXTAUTH] Password mismatch for user:", user.username);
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
