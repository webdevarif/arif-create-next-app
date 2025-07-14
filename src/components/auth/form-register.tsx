'use client';

import React, { useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { RegisterFormSchemaType, registerFormSchema } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { registerAction } from '@/actions/authActions';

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
import { Link } from '@/app/[locale]/lib/navigation';
import Error from '@/components/common/error';
import Success from '@/components/common/success';
import Loading from '@/components/common/loading';
import GoogleLogin from './form-social-login';
import { getPlans } from '@/app/[locale]/(frontend)/components/Pricing/data';
import { Icons } from '@/components/icons';
import { Heading } from '../common/typography';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { checkUsernameUnique, checkEmailUnique, checkPhoneUnique, checkWebsiteUnique } from '@/actions/authActions';
import { handleUsernameInput, handlePhoneInput, handleNoSpacesInput, normalizePhoneNumber } from '@/app/[locale]/lib/utils';

const RegisterForm = () => {
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();
    const [currentStep, setCurrentStep] = useState(1);
    const router = useRouter();

    const searchParams = useSearchParams();
    const planParam = searchParams.get('plan')?.toUpperCase(); // e.g., 'BASIC'

    const form = useForm<RegisterFormSchemaType>({
        resolver: zodResolver(registerFormSchema),
        defaultValues: {
            "name": "",
            "username": "",
            "email": "",
            "password": "",
            "confirmPassword": "",
            "phone": "",
            "subscriptionPlan": planParam || "FREE", // fallback to FREE or your default
            "website_url": "",
        }
    });

    const locale = useLocale();
    const t = useTranslations('Auth.register');
    const tPlans = useTranslations('Plans');

    const onSubmit = async (values: RegisterFormSchemaType) => {
        setError("");
        setSuccess("");
        
        startTransition(async () => {
            try {
                // Use server action for registration
                const result = await registerAction(values);

                if (!result.success) {
                    setError(result.error || 'Registration failed');
                    return;
                }

                // Show success message and instructions to check email
                setSuccess("Registration successful! Please check your inbox for a verification email.");
                // Do not auto-login or redirect
            } catch (error: any) {
                console.error('Registration error:', error);
                setError('Registration failed. Please try again.');
            }
        });
    }

    const handlePlanChange = (newPlan: string) => {
      form.setValue('subscriptionPlan', newPlan);
      const params = new URLSearchParams(searchParams.toString());
      params.set('plan', newPlan);
      router.replace(`?${params.toString()}`, { scroll: false });
    };

    const nextStep = () => {
        // Validate current step before proceeding
        const currentFields = currentStep === 1 
            ? ['name', 'username', 'email', 'phone', 'password', 'confirmPassword', 'website_url']
            : ['subscriptionPlan'];
        
        const isValid = currentFields.every(field => {
            const value = form.getValues(field as keyof RegisterFormSchemaType);
            return value && value.toString().trim() !== '';
        });

        if (isValid) {
            setCurrentStep(prev => prev + 1);
        } else {
            // Trigger validation for current step
            currentFields.forEach(field => {
                form.trigger(field as keyof RegisterFormSchemaType);
            });
        }
    };

    const prevStep = () => {
        setCurrentStep(prev => prev - 1);
    };

    const isStep1Valid = () => {
        const values = form.getValues();
        if (!values.name || !values.username || !values.email || !values.phone || !values.password || !values.confirmPassword || !values.website_url) {
            return false;
        }
        if (values.password !== values.confirmPassword) {
            return false;
        }
        if (Object.keys(form.formState.errors).length > 0) {
            return false;
        }
        return true;
    };

    const getStep1ErrorMessage = () => {
        const values = form.getValues();
        if (!values.name) return 'Full name is required';
        if (!values.username) return 'Username is required';
        if (!values.email) return 'Email is required';
        if (!values.phone) return 'Phone is required';
        if (!values.password) return 'Password is required';
        if (!values.confirmPassword) return 'Confirm password is required';
        if (!values.website_url) return 'Website URL is required';
        if (values.password !== values.confirmPassword) return 'Passwords do not match';
        if (Object.keys(form.formState.errors).length > 0) return 'Please fix the errors above';
        return '';
    };

    return (
        <div className='space-y-6'>
            {/* Success State: Only show this if registration is successful */}
            {success ? (
                <>
                    <Success 
                        title="Registration Successful"
                        message={success}
                        variant="success"
                        size="md"
                    />
                    <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
                        <Button asChild className='px-8 rounded-full' variant="destructive">
                            <Link href="/login">
                                <Icons.user className='w-4 h-4 mr-2' />
                                Login
                            </Link>
                        </Button>
                        <Button asChild className='px-8 rounded-full' variant="success">
                            <Link href="/">
                                <Icons.home className='w-4 h-4 mr-2' />
                                Home
                            </Link>
                        </Button>
                    </div>
                </>
            ) : (
                <>
                    {/* Step Indicator */}
                    <div className="flex items-center justify-center space-x-4 mb-8">
                        <div className={`flex items-center space-x-2 ${currentStep >= 1 ? 'text-primary' : 'text-muted-foreground'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                                currentStep >= 1 ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground'
                            }`}>
                                1
                            </div>
                            <span className="hidden sm:inline">{t('step1_title')}</span>
                        </div>
                        <div className={`w-8 h-1 ${currentStep >= 2 ? 'bg-success' : 'bg-muted'}`}></div>
                        <div className={`flex items-center space-x-2 ${currentStep >= 2 ? 'text-primary' : 'text-muted-foreground'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                                currentStep >= 2 ? 'bg-success text-primary-foreground' : 'bg-muted text-muted-foreground'
                            }`}>
                                2
                            </div>
                            <span className="hidden sm:inline">{t('step2_title')}</span>
                        </div>
                    </div>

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
                            icon={<Icons.alertCircle className="text-destructive w-5 h-5" />}
                            showRetry={false}
                        />
                    )}

                    {/* Step 1 and Step 2 forms go here as before */}
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            {/* Step 1: Personal Information */}
                            {currentStep === 1 && (
                                <div className="space-y-4">
                                    {/* Step title removed */}

                                    <div className="grid grid-cols-2 gap-x-4">
                                        <FormField
                                            control={form.control}
                                            name="name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>{t('fields.name')}</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                        {...field}
                                                        disabled={isPending}
                                                        placeholder='John'
                                                        className={form.formState.errors.name ? 'border-destructive' : ''}
                                                        onBlur={e => {
                                                            field.onBlur?.();
                                                            form.trigger('name');
                                                        }}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="username"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>{t('fields.username')}</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Input
                                                                {...field}
                                                                disabled={isPending}
                                                                placeholder='johndoe'
                                                                className={form.formState.errors.username ? 'border-destructive pr-10' : ''}
                                                                onInput={handleUsernameInput(field)}
                                                                onBlur={async (e) => {
                                                                    field.onBlur?.();
                                                                    await form.trigger('username');
                                                                    // Only check uniqueness if the username is valid
                                                                    if (!form.formState.errors.username) {
                                                                        const res = await checkUsernameUnique(e.target.value);
                                                                        if (res.exists) {
                                                                            form.setError('username', { type: 'manual', message: t('fields.username_already_taken') });
                                                                        } else {
                                                                            form.clearErrors('username');
                                                                        }
                                                                    }
                                                                }}
                                                            />
                                                            {form.formState.errors.username && (
                                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-destructive cursor-pointer" title={form.formState.errors.username.message}>
                                                                    <Icons.alertCircle className="w-4 h-4" />
                                                                </span>
                                                            )}
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-x-4">
                                        <FormField
                                            control={form.control}
                                            name="phone"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>{t('fields.phone')}</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Input
                                                                {...field}
                                                                disabled={isPending}
                                                                placeholder='+8801xxxxxxxx'
                                                                className={form.formState.errors.phone ? 'border-destructive pr-10' : ''}
                                                                onInput={handlePhoneInput(field)}
                                                                onBlur={async (e) => {
                                                                    field.onBlur?.();
                                                                    const raw = e.target.value;
                                                                    const normalized = normalizePhoneNumber(raw);
                                                                    let exists = false;
                                                                    if (raw && normalized && raw !== normalized) {
                                                                        const resRaw = await checkPhoneUnique(raw);
                                                                        const resNorm = await checkPhoneUnique(normalized);
                                                                        exists = resRaw.exists || resNorm.exists;
                                                                    } else {
                                                                        const res = await checkPhoneUnique(raw);
                                                                        exists = res.exists;
                                                                    }
                                                                    if (exists) {
                                                                        form.setError('phone', { type: 'manual', message: t('fields.phone_already_taken') });
                                                                    } else {
                                                                        form.clearErrors('phone');
                                                                    }
                                                                }}
                                                            />
                                                            {form.formState.errors.phone && (
                                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-destructive cursor-pointer" title={form.formState.errors.phone.message}>
                                                                    <Icons.alertCircle className="w-4 h-4" />
                                                                </span>
                                                            )}
                                                        </div>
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
                                                    <FormLabel>{t('fields.email')}</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Input
                                                                {...field}
                                                                disabled={isPending}
                                                                placeholder='john.doe@example.com'
                                                                type='email'
                                                                className={form.formState.errors.email ? 'border-destructive pr-10' : ''}
                                                                onInput={handleNoSpacesInput(field)}
                                                                onBlur={async (e) => {
                                                                    field.onBlur?.();
                                                                    const res = await checkEmailUnique(e.target.value);
                                                                    if (res.exists) {
                                                                        form.setError('email', { type: 'manual', message: t('fields.email_already_taken') });
                                                                    } else {
                                                                        form.clearErrors('email');
                                                                    }
                                                                }}
                                                            />
                                                            {form.formState.errors.email && (
                                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-destructive cursor-pointer" title={form.formState.errors.email.message}>
                                                                    <Icons.alertCircle className="w-4 h-4" />
                                                                </span>
                                                            )}
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <FormField
                                        control={form.control}
                                        name="website_url"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t('fields.website_url')}</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Input
                                                            {...field}
                                                            disabled={isPending}
                                                            placeholder='https://example.com'
                                                            type='url'
                                                            className={form.formState.errors.website_url ? 'border-destructive pr-10' : ''}
                                                            onInput={handleNoSpacesInput(field)}
                                                            onBlur={async (e) => {
                                                                field.onBlur?.();
                                                                // First, trigger built-in validation (e.g., URL format)
                                                                const valid = await form.trigger('website_url');
                                                                if (!valid) return; // If invalid, show the built-in error and skip uniqueness check

                                                                // Now check uniqueness only if the field is valid
                                                                const res = await checkWebsiteUnique(e.target.value);
                                                                if (res.exists) {
                                                                    form.setError('website_url', { type: 'manual', message: t('fields.website_url_already_taken') });
                                                                } else {
                                                                    form.clearErrors('website_url');
                                                                }
                                                            }}
                                                        />
                                                        {form.formState.errors.website_url && (
                                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-destructive cursor-pointer" title={form.formState.errors.website_url.message}>
                                                                <Icons.alertCircle className="w-4 h-4" />
                                                            </span>
                                                        )}
                                                    </div>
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
                                                    <FormLabel>{t('fields.password')}</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                        {...field}
                                                        disabled={isPending}
                                                        placeholder={t('fields.password')}
                                                        type='password'
                                                        autoComplete='new-password'
                                                        className={form.formState.errors.password ? 'border-destructive pr-10' : ''}
                                                        onBlur={async (e) => {
                                                            field.onBlur?.();
                                                            await form.trigger('password');
                                                        }}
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
                                                    <FormLabel>{t('fields.confirm_password')}</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                        {...field}
                                                        disabled={isPending}
                                                        placeholder={t('fields.confirm_password')}
                                                        type='password'
                                                        autoComplete='new-password'
                                                        className={form.formState.errors.confirmPassword ? 'border-destructive pr-10' : ''}
                                                        onBlur={async (e) => {
                                                            field.onBlur?.();
                                                            await form.trigger('confirmPassword');
                                                        }}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="flex justify-end pt-4">
                                        <Button
                                            variant='success'
                                            type="button"
                                            onClick={nextStep}
                                            disabled={!isStep1Valid()}
                                            title={!isStep1Valid() ? getStep1ErrorMessage() : undefined}
                                            className="px-8"
                                        >
                                            {t('next_step')}
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Step 2: Plan Selection */}
                            {currentStep === 2 && (
                                <div className="space-y-4">
                                    {/* Step title removed */}

                                    <FormField
                                        control={form.control}
                                        name="subscriptionPlan"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{tPlans('TITLE')}</FormLabel>
                                                <FormControl>
                                                    <RadioGroup
                                                        onValueChange={handlePlanChange}
                                                        value={field.value}
                                                        className="grid grid-cols-1 md:grid-cols-2 gap-3"
                                                    >
                                                        {getPlans(tPlans).map((plan) => {
                                                            const isActive = field.value === plan.handle;
                                                            return (
                                                                <div key={plan.handle} className="relative">
                                                                    <RadioGroupItem
                                                                        value={plan.handle}
                                                                        id={plan.handle}
                                                                        className="sr-only"
                                                                    />
                                                                    <label
                                                                        htmlFor={plan.handle}
                                                                        className={`
                                                                            w-full px-3 py-4 border rounded-xl transition-all duration-200 cursor-pointer
                                                                            ${isActive
                                                                                ? 'bg-success/10 scale-105 ring-2 ring-success border border-success'
                                                                                : 'bg-gray-50 hover:scale-102 border-gray-200'}
                                                                            min-h-[110px] max-w-xl mx-auto flex flex-col gap-2 relative
                                                                        `}
                                                                        style={{ fontSize: '0.97rem' }}
                                                                    >
                                                                        {/* Top row: icon, name, check */}
                                                                        <div className="flex items-center gap-2 w-full">
                                                                                <span className={`flex items-center justify-center w-8 h-8 rounded-full ${isActive ? 'bg-success' : 'bg-gray-100'}`}>
                                                                                    <Icons.crown className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                                                                                </span>
                                                                                <div className="flex flex-col">
                                                                                    <Heading as='h5' size='sm' className='font-semibold font-hind-siliguri'>
                                                                                        {tPlans(plan.handle)}
                                                                                    </Heading>
                                                                                    {/* Price and unit */}
                                                                                    <div className="flex flex-col items-center">
                                                                                        <span className="text-sm font-bold text-primary">
                                                                                            {`৳${plan.price}`}
                                                                                            <span className="text-xs font-normal text-muted-foreground ml-1">/মাসিক</span>
                                                                                        </span>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            {isActive && (
                                                                                <Icons.checkCircle className="w-5 h-5 absolute top-2 right-2 text-success" />
                                                                            )}
                                                                        {/* Description full width */}
                                                                        <span className="text-xs text-muted-foreground mt-1 w-full text-center truncate" title={tPlans(`${plan.handle}_DESCRIPTION`)}>
                                                                            {tPlans(`${plan.handle}_DESCRIPTION`)}
                                                                        </span>
                                                                    </label>
                                                                </div>
                                                            );
                                                        })}
                                                    </RadioGroup>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="flex justify-between pt-4">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={prevStep}
                                            disabled={isPending}
                                        >
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            {t('previous_step', { defaultValue: 'Previous' })}
                                        </Button>
                                        <Button
                                            type="submit"
                                            variant='success'
                                            disabled={isPending}
                                            className="px-8"
                                        >
                                            {isPending ? t('submitting') : t('submit')}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </form>
                    </Form>

                    {/* SOCIAL LOGIN */}
                    {/* <GoogleLogin /> */}

                    {/* MORE INFO */}
                    <div className='text-center text-foreground'>
                        {t('already_have_account')}{' '}
                        <Link className='text-destructive' href="/login">{t('login')}</Link>
                    </div>
                </>
            )}
        </div>
    )
}

export default RegisterForm;