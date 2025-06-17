'use client';

import React, { useTransition } from 'react'
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { FormEvent, useState } from 'react';
import { FormSchemaType, formSchema } from './constant';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import { AlertError } from '@/components/alerts/alert-error'
import { useSearchParams } from "next/navigation";
import { LuLoader2 } from "react-icons/lu";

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
import Link from 'next/link';
import { login } from '@/actions/login';
import AlertSuccess from '@/components/alerts/alert-success';
import GoogleLogin from '../social-login/google-login';

const FormLogin = () => {
    const [isPending, startTransition] = useTransition();

    const searchParams = useSearchParams();

    const callbackUrl = searchParams.get("callbackUrl") as string;

    const urlError =
        searchParams.get("error") === "OAuthAccountNotLinked"
            ? "Email not linked to account"
            : "";

    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [showTwoFactor, setShowTwoFactor] = useState<boolean>(false);

    const form = useForm<FormSchemaType>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: "",
            password: "",
        },
    });
    const locale = useLocale();

    const t = useTranslations('Login');
    const onSubmit = (values: FormSchemaType) => {
        setError("");
        setSuccess("");

        startTransition(() => {
            login(values, callbackUrl)
            .then((data) => {
                console.log("data", data);
                if (data?.error) {
                    form.reset();
                    setError(data?.error);
                } 
                // if (data?.success) {
                //     form.reset();
                //     setSuccess(data?.success);
                // }

                // if (data?.twoFactor) {
                //     setShowTwoFactor(true);
                // }
            })
            .catch(() => {
                setError("Something went wrong");
            });
        });
    }

return (
    <div className='space-y-6'>
        {/* HEADER */}
        <header className="flex flex-col justify-center gap-2">
            <h1 className="text-center text-xl font-semibold">Sign into My Application</h1>
            <p className="text-center text-sm font-normal text-gray-500">Welcome back! Please sign in to continue</p>
        </header>

        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
            >
                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="username"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email/Username</FormLabel>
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
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Password</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled={isPending}
                                        placeholder=''
                                        type='password'
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <AlertSuccess message={success} />
                    <AlertError message={error || urlError} />
                    <div>
                        <Button className='w-full'>
                            { isPending && <LuLoader2 className="mr-2 h-6 w-6 animate-spin" /> }
                            {showTwoFactor ? "Confirm" : "Sign in"}
                        </Button>
                    </div>
                </div>
            </form>
        </Form>

        {/* SOCIAL LOGIN */}
        <div className='flex gap-3'>
            <GoogleLogin />
            <Button variant={'outline'} className='gap-2 flex-grow'>
                <span className="inline-flex"><FaFacebook className='w-4 h-4 text-[#1977F3]' /></span>
                <span className='inline-flex'>Facebook</span>
            </Button>
        </div>

        {/* MORE INFO */}
        <div className='text-center text-foreground'>
            Don’t have an account? <Link href={`/${locale}/register`}>Sign up</Link>
        </div>
    </div>
)
}

export default FormLogin