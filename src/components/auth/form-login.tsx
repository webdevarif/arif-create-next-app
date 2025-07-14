'use client';

import React, { useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { LoginFormSchemaType, loginFormSchema } from '@/app/[locale]/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from 'sonner';
import { signIn } from 'next-auth/react';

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
import { Link } from '@/app/[locale]/lib/navigation';
import { loginAction } from '@/app/[locale]/actions/authActions';
import Error from '@/components/common/error';
import Loading from '@/components/common/loading';
import { Icons } from '@/components/icons';
import { Loader2 } from 'lucide-react';
import { resendVerificationEmailAction } from '@/app/[locale]/actions/authActions';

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
    const [resendLoading, setResendLoading] = useState(false);

    const form = useForm<LoginFormSchemaType>({
        resolver: zodResolver(loginFormSchema),
        defaultValues: {
            username: "",
            password: "",
        },
    });
    const locale = useLocale();

    const t = useTranslations('Auth.login');

    const onSubmit = async (values: LoginFormSchemaType) => {
        setError("");

        startTransition(async () => {
            try {
                // Use server action for login validation
                const result = await loginAction(values);

                if (!result.success) {
                    setError(result.error);
                    toast.error(result.error);
                    return;
                }

                // If login successful, sign in with NextAuth
                const signInResult = await signIn('credentials', {
                    username: values.username,
                    password: values.password,
                    redirect: false,
                });

                if (signInResult?.error) {
                    setError('Session creation failed. Please try again.');
                    toast.error('Session creation failed. Please try again.');
                    return;
                }

                toast.success(result.message || "Login successful!");
                
                setTimeout(() => {
                    if (callbackUrl) {
                        router.push(callbackUrl);
                    } else {
                        router.push('/dashboard');
                    }
                }, 1000);

            } catch (error) {
                console.error('[LOGIN FORM] Error:', error);
                setError('An unexpected error occurred during login.');
                toast.error('An unexpected error occurred during login.');
            }
        });
    }

    // Helper to check if error is for unverified email
    const isNotVerifiedError = error && error.toLowerCase().includes('verify your email');

    // Handler for resend verification
    const handleResendVerification = async () => {
        setResendLoading(true);
        try {
            const identifier = form.getValues('username');
            const result = await resendVerificationEmailAction(identifier);
            if (result.success) {
                toast.success('Verification email sent!');
            } else {
                toast.error(result.error || 'Failed to send verification email.');
            }
        } catch (err) {
            toast.error('Failed to send verification email.');
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div className='space-y-6'>
            {/* Loading State */}
            {isPending && (
                <Loading 
                    title={t('submitting')}
                    message={t('loading_message')}
                    variant="primary"
                    size="sm"
                    showCard={false}
                />
            )}

            {/* Error State */}
            {(error || urlError) && (
                <>
                <Error 
                    title={t('error_title')}
                    message={error || t('url_error')}
                    variant="danger"
                    size="sm"
                    icon={<Icons.alertCircle className="text-destructive w-4 h-4" />}
                    showRetry={false}
                />
                {/* Resend verification button for unverified email error */}
                {isNotVerifiedError && (
                    <div className="flex justify-center mt-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={resendLoading}
                            onClick={handleResendVerification}
                        >
                            {resendLoading ? t('resending') : t('resend_verification')}
                        </Button>
                    </div>
                )}
                </>
            )}

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-4">
                        <FormField
                            control={form.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t('fields.username')}</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            disabled={isPending}
                                            placeholder='johndoe@example.com'
                                            className={form.formState.errors.username ? 'border-destructive' : ''}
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
                                    <FormLabel>{t('fields.password')}</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            disabled={isPending}
                                            placeholder={t('fields.password')}
                                            type='password'
                                            autoComplete='current-password'
                                            className={form.formState.errors.password ? 'border-destructive' : ''}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div>
                            <Button 
                                variant={'success'}
                                className='w-full' disabled={isPending}>
                                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isPending ? t('submitting') : t('submit')}
                            </Button>
                        </div>
                    </div>
                </form>
            </Form>

            {/* MORE INFO */}
            <div className='text-center text-foreground'>
                {t('dont_have_account')} <Link className='text-destructive' href={`/register`}>{t('register')}</Link>
            </div>
        </div>
    )
}

export default LoginForm;