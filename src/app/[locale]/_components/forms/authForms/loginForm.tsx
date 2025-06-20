'use client';

import React, { useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormSchemaType, formSchema } from '@/components/auth/form-login/constant';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FaFacebook } from "react-icons/fa";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from 'sonner';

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
import GoogleLogin from '@/components/auth/social-login/google-login';
import { login } from '@/utils/user-operations';
import Error from '@/app/[locale]/_components/common/error';
import Success from '@/app/[locale]/_components/common/success';
import Loading from '@/app/[locale]/_components/common/loading';

const LoginForm = () => {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const searchParams = useSearchParams();

    const callbackUrl = searchParams.get("callbackUrl") as string;

    const urlError =
        searchParams.get("error") === "OAuthAccountNotLinked"
            ? "Email not linked to account"
            : "";

    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");

    const form = useForm<FormSchemaType>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: "",
            password: "",
        },
    });
    const locale = useLocale();

    const t = useTranslations('Login');
    const onSubmit = async (values: FormSchemaType) => {
        setError("");
        setSuccess("");

        const result = await login(values, callbackUrl);
        
        if (result.error) {
            setError(result.error);
            toast.error(result.error);
        }
        if (result.success) {
            setSuccess(result.message || "Login successful!");
            toast.success(result.message || "Login successful!");
            
            setTimeout(() => {
                if (result.redirectUrl) {
                    router.push(result.redirectUrl);
                } else if (callbackUrl) {
                    router.push(callbackUrl);
                } else {
                    router.push('/dashboard');
                }
            }, 1000);
        }
    }

    return (
        <div className='space-y-6'>
            {/* HEADER */}
            <header className="flex flex-col justify-center gap-2">
                <h1 className="text-center text-xl font-semibold">Sign into My Application</h1>
                <p className="text-center text-sm font-normal text-gray-500">Welcome back! Please sign in to continue</p>
            </header>

            {/* Loading State */}
            {isPending && (
                <Loading 
                    title="Signing in..."
                    message="Please wait while we authenticate your credentials"
                    variant="primary"
                    size="sm"
                    showCard={false}
                />
            )}

            {/* Error State */}
            {(error || urlError) && (
                <Error 
                    title="Login Failed"
                    message={error || urlError}
                    variant="danger"
                    size="sm"
                    showRetry={false}
                />
            )}

            {/* Success State */}
            {success && (
                <Success 
                    title="Login Successful"
                    message={success}
                    variant="success"
                    size="sm"
                />
            )}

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
                        <div>
                            <Button className='w-full' disabled={isPending}>
                                { isPending ? 'Signing in...' : 'Sign in' }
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
                Don't have an account? <Link href={`/${locale}/register`}>Sign up</Link>
            </div>
        </div>
    )
}

export default LoginForm;