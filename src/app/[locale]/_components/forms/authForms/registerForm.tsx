'use client';

import React, { useTransition } from 'react'
import * as z from 'zod';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { formSchema } from '@/components/auth/form-register/constant';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';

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
import { register } from '@/utils/user-operations';
import Link from 'next/link';
import { FcGoogle } from 'react-icons/fc';
import { FaFacebook } from 'react-icons/fa';
import Error from '@/app/[locale]/_components/common/error';
import Success from '@/app/[locale]/_components/common/success';
import Loading from '@/app/[locale]/_components/common/loading';

const RegisterForm = () => {
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            "first_name": "",
            "last_name": "",
            "username": "",
            "email": "",
            "password": "",
            "phone": "",
        }
    });

    const locale = useLocale();
    const t = useTranslations('Login');
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setError("");
        setSuccess("");
        
        const result = await register(values);
        
        if (result.error) {
            setError(result.error);
        }
        if (result.success) {
            setSuccess(result.message || "Registration successful!");
            form.reset();
            setTimeout(() => {
                router.push('/login');
            }, 1000);
        }
    }
    return (
        <div className='space-y-6'>
            <header className="flex flex-col justify-center gap-2">
                <h1 className="text-center text-xl font-semibold">Create an Account</h1>
                <p className="text-center text-sm font-normal text-gray-500">Welcome! Please create an account to continue</p>
            </header>

            {/* Loading State */}
            {isPending && (
                <Loading 
                    title="Creating account..."
                    message="Please wait while we create your account"
                    variant="primary"
                    size="sm"
                    showCard={false}
                />
            )}

            {/* Error State */}
            {error && (
                <Error 
                    title="Registration Failed"
                    message={error}
                    variant="danger"
                    size="sm"
                    showRetry={false}
                />
            )}

            {/* Success State */}
            {success && (
                <Success 
                    title="Registration Successful"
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
                        <div className="grid grid-cols-2 gap-x-4">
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
                                            placeholder='John'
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
                                            placeholder='Doe'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-x-4">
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
                                            placeholder='johndoe'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone</FormLabel>
                                        <FormControl>
                                            <Input
                                            {...field}
                                            disabled={isPending}
                                            placeholder='+1234567890'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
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
                                        placeholder='john.doe@example.com'
                                        type='email'
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-2 gap-x-4">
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
                                            placeholder='**********'
                                            type='password'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="confirmPassword"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Confirm Password</FormLabel>
                                        <FormControl>
                                            <Input
                                            {...field}
                                            disabled={isPending}
                                            placeholder='**********'
                                            type='password'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <div>
                            <Button className='w-full'
                                disabled={isPending}
                            >
                                { isPending ? 'Creating Account...' : 'Create an Account' }
                            </Button>
                        </div>
                    </div>
                </form>
            </Form>

            {/* SOCIAL LOGIN */}
            <div className='flex gap-3'>
                <Button variant={'outline'} className='gap-2 flex-grow'>
                    <span className="inline-flex"><FcGoogle className='w-4 h-4'/></span>
                    <span className='inline-flex'>Google</span>
                </Button>
                <Button variant={'outline'} className='gap-2 flex-grow'>
                    <span className="inline-flex"><FaFacebook className='w-4 h-4 text-[#1977F3]'/></span>
                    <span className='inline-flex'>Facebook</span>
                </Button>
            </div>

            {/* MORE INFO */}
            <div className='text-center text-foreground'>
                Already have an account? <Link href={`/${locale}/login`}>Login</Link>
            </div>
        </div>
    )
}

export default RegisterForm;