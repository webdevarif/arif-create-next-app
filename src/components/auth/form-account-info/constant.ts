import * as z from 'zod';

export const formSchema = z.object({
    first_name: z.string().min(1, {
        message: "First Name is required"
    }),
    last_name: z.string(),
    email: z.string().email({
        message: "Email is required"
    }),
    username: z.string().min(1, {
        message: "Username is required"
    }),
})

export type FormSchemaType = z.infer<typeof formSchema>;
