'use client';

import React, { useState, useTransition } from 'react';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LuLoader2 } from 'react-icons/lu';
import { formSchema, FormSchemaType } from './constant';
import { changePassword } from '@/actions/changePassword';
import { Progress } from "@/components/ui/progress";
import { usePasswordStrength } from '@/data/password-strength-config'; // Adjust the import path as necessary

const FormChangePassword = () => {
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();

    const form = useForm<FormSchemaType>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            current_password: "",
            new_password: "",
        },
    });

    const locale = useLocale();
    const t = useTranslations('Login');

    const { passwordStrengthText, progress, progressColor, handleNewPasswordChange } = usePasswordStrength();

    const onSubmit = (values: FormSchemaType) => {
        setError("");
        setSuccess("");

        startTransition(() => {
            changePassword(values)
                .then((data) => {
                    if (data?.error) {
                        setError(data?.error);
                    } else {
                        form.reset();
                        setSuccess(data.success);
                    }
                });
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className='text-xl'>Password</CardTitle>
                <CardDescription>
                    Change your password here. After saving, you&apos;ll be logged out.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                        <FormField
                            control={form.control}
                            name="current_password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Current Password</FormLabel>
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
                        <FormField
                            control={form.control}
                            name="new_password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>New Password</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            disabled={isPending}
                                            placeholder=''
                                            type='password'
                                            onChange={(e) => {
                                                field.onChange(e);
                                                handleNewPasswordChange(e.target.value);
                                            }}
                                        />
                                    </FormControl>
                                    <div className="mt-2 text-sm text-gray-600 flex gap-2">
                                        Password Strength: <strong className='ms-auto'>{passwordStrengthText}</strong>
                                    </div>
                                    <Progress value={progress} className={'h-[0.5rem]'} indicatorColor={progressColor} />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <AlertError message={error} />
                        <AlertSuccess message={success} />
                        <div>
                            <Button disabled={isPending || progress <= 50}>
                                {isPending && <LuLoader2 className="mr-2 h-6 w-6 animate-spin" />}
                                {isPending ? "Changing..." : "Change"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};

export default FormChangePassword;
