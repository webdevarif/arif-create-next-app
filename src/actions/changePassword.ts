"use server";

import { formSchema, FormSchemaType } from '@/components/auth/form-change-password/constant';
import bcrypt from "bcrypt";
import { db } from '@/lib/db';
import { getUserByEmail } from '@/data/user';
import { auth } from "@/lib/auth";

// CHANGE PASSWORD
export const changePassword = async (values: FormSchemaType) => {
    const validatedFields = formSchema.safeParse(values);
    const user = await auth();

    if (!validatedFields.success) {
        return { error: "Invalid fields!" };
    }

    if (!user || !user.user?.email) {
        return { error: "Unauthorized" };
    }

    const userDB = await getUserByEmail(user.user.email);

    if (!userDB) {
        return { error: "User not found" };
    }

    const { current_password, new_password } = validatedFields.data;

    if (!userDB.password) {
        return { error: "Password is not in use!" };
    }

    if (!await bcrypt.compare(current_password, userDB.password)) {
        return { error: "Current password is incorrect!" };
    }

    const hashedNewPassword = await bcrypt.hash(new_password, 10);

    if (await bcrypt.compare(new_password, userDB.password)) {
        return { error: "Can't use current password as new one!" };
    }

    await db.user.update({
        where: { email: user.user.email },
        data: { password: hashedNewPassword },
    });

    return { success: "Password successfully changed!" };
};
