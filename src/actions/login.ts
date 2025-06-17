"use server";

import { FormSchemaType, formSchema } from '@/components/auth/form-login/constant';
import { DEFAULT_LOGIN_REDIRECT } from '@/lib/routes';
import { signIn, signOut } from '@/lib/auth';
import { AuthError } from 'next-auth';
import { getUserByUsernameOrEmail } from '@/data/user';
import bcrypt from "bcryptjs";

export const login = async (values: FormSchemaType, callbackUrl?: string) => {
    
    const validatedFields = formSchema.safeParse(values);

    if (!validatedFields.success) {
        return {
            error: "Invalid fields!",
        };
    }

    const { username, password } = validatedFields.data;

    const existingUser = await getUserByUsernameOrEmail(username);

    if (!existingUser || !existingUser.email || !existingUser.password) {
        console.log("[LOGIN] User validation failed:", { 
            exists: !!existingUser, 
            hasEmail: !!existingUser?.email, 
            hasPassword: !!existingUser?.password 
        });
        return {
            error: "User does not exist!",
        };
    }

    const passwordsMatch = await bcrypt.compare(password, existingUser.password);

    if (!passwordsMatch) {
        return {
            error: "Password is incorrect!",
        };
    }

    try {
        console.log("[LOGIN] Attempting to sign in with credentials");
        await signIn("credentials", {
            username,
            password,
            redirectTo: callbackUrl || DEFAULT_LOGIN_REDIRECT,
        });
        console.log("[LOGIN] Sign in successful");
    } catch (error) {
        console.error("[LOGIN] Sign in error:", error);
        if (error instanceof AuthError) {
            switch (error.type) {
                case "CredentialsSignin":
                    return { error: "Invalid credentials!" };
                default:
                    return { error: "Something went wrong!" };
            }
        }

        throw error;
    }
};

export const logOut = async () => {
    await signOut();
};