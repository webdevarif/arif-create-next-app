'use client';

import React, { useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { RegisterFormSchemaType, registerFormSchema } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useRegistration } from '@/hooks/useAuth';
import { SUBSCRIPTION_PLANS } from '@/lib/subscription-config';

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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@/lib/navigation';
import Error from '@/components/common/error';
import Success from '@/components/common/success';
import Loading from '@/components/common/loading';
import GoogleLogin from './form-social-login';

const RegisterForm = () => {
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const { register, isLoading: isRegistering, error: registerError } = useRegistration();

    const form = useForm<RegisterFormSchemaType>({
        resolver: zodResolver(registerFormSchema),
        defaultValues: {
            "name": "",
            "username": "",
            "email": "",
            "password": "",
            "confirmPassword": "",
            "phone": "",
            "subscriptionPlan": "Free",
        }
    });

    const locale = useLocale();
    const t = useTranslations('Login');
    const onSubmit = async (values: RegisterFormSchemaType) => {
        setError("");
        setSuccess("");
        
        console.log('Registration values:', values); // Debug log
        
        try {
            // Use the useRegistration hook
            const result = await register(values);

            if (!result.success) {
                setError(result.error || 'Registration failed');
                return;
            }

            // User created successfully, now sign them in
            const signInResult = await signIn('credentials', {
                username: values.username,
                password: values.password,
                redirect: false,
            });
            
            if (signInResult?.error) {
                setError(signInResult.error);
            } else if (signInResult?.ok) {
                setSuccess("Registration successful! Redirecting...");
                setTimeout(() => {
                    router.push('/dashboard');
                }, 1000);
            }
        } catch (error: any) {
            console.error('Registration error:', error);
            setError('Registration failed. Please try again.');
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
                        <FormField
                            control={form.control}
                            name="name"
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
                        
                        {/* Subscription Plan Selection */}
                        <div className="space-y-4">
                            <FormField
                                control={form.control}
                                name="subscriptionPlan"
                                render={({ field }) => (
                                    <FormItem className="space-y-4">
                                        <FormLabel className="text-base font-semibold">Choose Your Plan</FormLabel>
                                        <FormControl>
                                            <RadioGroup
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                                className="grid grid-cols-1 lg:grid-cols-2 gap-4"
                                            >
                                                {SUBSCRIPTION_PLANS.map((plan) => (
                                                    <div key={plan.name} className="relative">
                                                        <RadioGroupItem
                                                            value={plan.name}
                                                            id={plan.name}
                                                            className="peer sr-only"
                                                        />
                                                        <label
                                                            htmlFor={plan.name}
                                                            className="flex flex-col p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 peer-checked:border-primary peer-checked:bg-primary/5 hover:border-primary/50"
                                                        >
                                                            <Card className="border-0 shadow-none">
                                                                <CardHeader className="pb-2">
                                                                    <div className="flex items-center justify-between">
                                                                        <CardTitle className="text-lg font-semibold">
                                                                            {plan.display_name}
                                                                        </CardTitle>
                                                                        {plan.popular && (
                                                                            <Badge variant="secondary" className="bg-primary text-primary-foreground">
                                                                                Popular
                                                                            </Badge>
                                                                        )}
                                                                    </div>
                                                                    <CardDescription className="text-sm text-muted-foreground">
                                                                        {plan.description}
                                                                    </CardDescription>
                                                                    <div className="text-2xl font-bold">
                                                                        ${plan.price}
                                                                        <span className="text-sm font-normal text-muted-foreground">
                                                                            /month
                                                                        </span>
                                                                    </div>
                                                                </CardHeader>
                                                                <CardContent className="pt-0">
                                                                    <ul className="space-y-2 text-sm">
                                                                        {plan.features.map((feature, index) => (
                                                                            <li key={index} className="flex items-center">
                                                                                <span className="mr-2 text-green-500">✓</span>
                                                                                {feature.title}
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                </CardContent>
                                                            </Card>
                                                        </label>
                                                    </div>
                                                ))}
                                            </RadioGroup>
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
            <GoogleLogin />

            {/* MORE INFO */}
            <div className='text-center text-foreground'>
                Already have an account? <Link href={`/${locale}/login`}>Login</Link>
            </div>
        </div>
    )
}

export default RegisterForm;