import * as z from 'zod';

export const formSchema = z.object({
    current_password: z.string().min(1, {
        message: "Current Password is required"
    }),
    new_password: z.string().min(1, {
        message: "New Password is required"
    }),
})

export type FormSchemaType = z.infer<typeof formSchema>;