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
    
    await db.user.create({
        data: {
            first_name, 
            last_name, 
            username, 
            email, 
            password: hashedPassword,
            phone,
            is_active: true,
            is_superuser: true,
            role: "admin",
            plan: "Free",
            created_at: new Date(),
            updated_at: new Date(),
        }
    });

    // TODO: Send Verification Token Email

    return { 
        success: "User successfully created!"
    }
}