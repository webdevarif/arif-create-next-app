// authAction.ts
"use server";

import { signOut } from '@/lib/auth';
import { register } from '@/utils/user-operations';
import { AuthResult, RegisterData } from '@/types/authTypes';
import { formSchema, FormSchemaType } from '@/components/auth/form-register/constant';

// /**
//  * Register new user
//  */
// export async function registerAction(values: FormSchemaType): Promise<AuthResult> {
//   try {
//     const validatedFields = formSchema.safeParse(values);

//     if (!validatedFields.success) {
//       return {
//         success: false,
//         error: "Invalid fields!"
//       };
//     }

//     const { email, password, first_name, last_name, username, phone } = validatedFields.data;
    
//     // Use userOperations for registration
//     const result = await register({
//       first_name,
//       last_name,
//       username,
//       email,
//       password,
//       phone
//     });

//     return result as AuthResult;

//   } catch (error) {
//     console.error("[AUTH_ACTIONS] Register error:", error);
//     return {
//       success: false,
//       error: "Registration failed. Please try again."
//     };
//   }
// }

export async function logoutAction(): Promise<AuthResult> {
  try {
    await signOut();
    return {
      success: true,
      message: "Logout successful!"
    };
  } catch (error) {
    console.error("[AUTH_ACTIONS] Logout error:", error);
    return {
      success: false,
      error: "Logout failed!"
    };
  }
}

// Note: Login and logout are now handled by NextAuth client-side
// Login: use signIn from 'next-auth/react'
// Logout: use signOut from 'next-auth/react'