import * as z from 'zod';

export const formSchema = z.object({
    username: z.string().min(1,{
        message: "Username/Email is required"
    }),
    password: z.string().min(1, {
        message: "Password is required"
    }),
})

export type FormSchemaType = z.infer<typeof formSchema>;