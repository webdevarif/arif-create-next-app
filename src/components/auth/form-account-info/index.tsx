'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertError } from '@/components/alerts/alert-error';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import AlertSuccess from '@/components/alerts/alert-success';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LuLoader2 } from 'react-icons/lu';
import { formSchema, FormSchemaType } from './constant';
import { useSession } from "next-auth/react";

const FormAccountInfo = () => {
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();
    const { update: updateSession, data: userAuth } = useSession();

    const [user, setUser] = useState(null);
    
    const form = useForm<FormSchemaType>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            first_name: undefined,
            last_name: undefined,
            email: undefined,
            username: undefined,
        },
    });

    const locale = useLocale();
    const t = useTranslations('Login');

    const onSubmit = (values: FormSchemaType) => {
        setError("");
        setSuccess("");

        console.log("values", values);

        // startTransition(() => {
        //     changePassword(values)
        //         .then((data) => {
        //             if (data?.error) {
        //                 setError(data?.error);
        //             } else {
        //                 form.reset();
        //                 setSuccess(data.success);
        //             }
        //         });
        // });
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            console.log("User is ", userAuth);
            // form.setValue("first_name", userAuth?.user?.first_name as string);
            // form.setValue("last_name", userAuth?.user?.last_name as string);
            // form.setValue("username", userAuth?.user?.username as string);
            // form.setValue("email", userAuth?.user?.email as string);
            // // form.setValue("role", userAuth?.user?.role as "ADMIN" | "USER");
            // // form.setValue(
            // //     "isTwoFactorEnabled",
            // //     userAuth?.user?.isTwoFactorEnabled as boolean,
            // // );
        });
        () => { clearTimeout(timeout); };
    }, [form, userAuth]);
    
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <div>{JSON.stringify(user)}</div>
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className='text-xl'>Personal</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="first_name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>First Name</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        {...field}
                                                        disabled={isPending}
                                                        placeholder=''
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="last_name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Last Name</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        {...field}
                                                        disabled={isPending}
                                                        placeholder=''
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <FormField
                                    control={form.control}
                                    name="username"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Username</FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    disabled={isPending}
                                                    placeholder=''
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Email</FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    disabled={isPending}
                                                    placeholder=''
                                                    type='email'
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* <Card>
                        <CardHeader>
                            <CardTitle className='text-xl'>Name</CardTitle>
                        </CardHeader>
                        <CardContent>
                        </CardContent>
                    </Card> */}

                    <div>
                        <AlertError message={error} />
                        <AlertSuccess message={success} />
                        <div>
                            <Button disabled={isPending}>
                                {isPending && <LuLoader2 className="mr-2 h-6 w-6 animate-spin" />}
                                {isPending ? "Saving..." : "Save"}
                            </Button>
                        </div>
                    </div>
                </div>
            </form>
        </Form>
    );
};

export default FormAccountInfo;
