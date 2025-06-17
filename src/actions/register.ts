"use server";

import { formSchema, FormSchemaType } from '@/components/auth/form-register/constant';
import bcrypt from "bcrypt";
import { db } from '@/lib/db';
import { getUserByEmail } from '@/data/user';

export const register = async (values: FormSchemaType) => {
    const validatedFields = formSchema.safeParse(values);

    if(!validatedFields.success){
        return { error: "Invalid fields!" }
    }
    const { email, password, first_name, last_name, username, phone } = validatedFields.data;
    const hashedPassword = await bcrypt.hash(password, 10);
    const existingUser = await getUserByEmail(email);
    
    if(existingUser){
        return { error: "Email already in use!" }
    }
    
    // Create or get the user role
    let userRole = await db.role.findUnique({
        where: { handle: 'user' },
    });

    if (!userRole) {
        // Create the user role if it doesn't exist
        userRole = await db.role.create({
            data: {
                title: 'User',
                handle: 'user',
                system: true,
            }
        });
    }

    await db.user.create({
        data: {
            first_name, 
            last_name, 
            username, 
            email, 
            password: hashedPassword,
            roleId: userRole.id,
            phone,
            is_active: true,
            is_superuser: false,
            plan: "Free",
            created_at: new Date(),
            updated_at: new Date(),
        }
    });

    // TODO: Send Verification Token Email

    return { success: "User successfully created!"}
}