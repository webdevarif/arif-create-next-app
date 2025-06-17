// auth.config.ts
import Credentials from "next-auth/providers/credentials";
import { formSchema } from "@/components/auth/form-login/constant";
import { getUserByUsernameOrEmail } from "@/data/user";
import bcrypt from "bcryptjs";
import Google from "next-auth/providers/google";
import Config from "./config";

const authConfig = {
    providers: [
        Google({
            clientId: process.env.AUTH_GOOGLE_ID as string,
            clientSecret: process.env.AUTH_GOOGLE_SECRET as string,
            async profile(profile) {
                const roleId = await Config.getRoleIdByHandle('user');
                const username = profile.email?.split('@')[0];

                return {
                    id: profile.sub,
                    first_name: profile.given_name,
                    last_name: profile.family_name,
                    email: profile.email,
                    image: profile.picture,
                    roleId: roleId,
                    username,
                };
            },
        }),
        Credentials({
            async authorize(credentials) {
                const validatedFields = formSchema.safeParse(credentials);

                if (!validatedFields.success) {
                    return null;
                }

                    const { username, password } = validatedFields.data;
                    const user = await getUserByUsernameOrEmail(username);

                if (!user || !user.password) {
                    return null;
                }

                    const passwordsMatch = await bcrypt.compare(password, user.password);

                    if (passwordsMatch) {
                        return {
                        id: user.id.toString(),
                            first_name: user.first_name || "",
                            last_name: user.last_name || "",
                        username: user.username,
                        email: user.email,
                        roleId: user.roleId,
                        is_active: user.is_active,
                        is_superuser: user.is_superuser,
                        };
                }

                return null;
            },
        }),
    ],
};

export default authConfig;
