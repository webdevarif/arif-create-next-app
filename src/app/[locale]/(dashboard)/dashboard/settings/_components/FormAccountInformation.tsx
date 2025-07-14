"use client";
import React, { useState, useEffect } from 'react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSession } from 'next-auth/react';
import { useTransition } from 'react';
import { AccountFormSchemaType } from '@/app/[locale]/types/schemas';
import { Icons } from '@/components/icons';
import { accountFormSchema } from '@/app/[locale]/types/schemas';
import { updateProfileAction } from '@/app/[locale]/actions/authActions';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from '@/components/ui/card';

const FormAccountInformation = () => {
    const { data: session, update } = useSession();
    const [isPending, startTransition] = useTransition();
    const [isEditing, setIsEditing] = useState(false);
    const form = useForm<AccountFormSchemaType>({
        resolver: zodResolver(accountFormSchema),
        defaultValues: {
          name: session?.user?.name || '',
          username: session?.user?.username || '',
          email: session?.user?.email || '',
          phone: session?.user?.phone || '',
        },
      });

    // Update form when session changes, but only reset if not editing
    useEffect(() => {
      if (session?.user && !isEditing) {
        form.reset({
          name: session.user.name || '',
          username: session.user.username || '',
          email: session.user.email || '',
          phone: session.user.phone || '',
        });
      }
    }, [session, form, isEditing]);

    const onSubmit = async (data: AccountFormSchemaType) => {
      console.log('submit');
      startTransition(async () => {
        try {
          const result = await updateProfileAction({
            name: data.name,
            username: data.username,
            phone: data.phone,
          });

          if (result.success) {
            toast.success('Profile updated! Please log out and log in again to see changes.');
            await update(); // Try to update session
            setIsEditing(false);
            window.location.reload();
          } else {
            toast.error(result.error || 'Failed to update profile');
          }
        } catch (error) {
          toast.error('An error occurred while updating profile');
        }
      });
    };

    return (   
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>
            Update your account information to keep your account secure.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form} key={session?.user?.email || 'form'}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={!isEditing || isPending} />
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
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={!isEditing || isPending} />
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
                      <Input {...field} type="email" disabled={true} />
                    </FormControl>
                    <FormMessage />
                    <p className="text-xs text-muted-foreground">
                      Email cannot be changed. Contact support if you need to update your email address.
                    </p>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={!isEditing || isPending} placeholder="Enter your phone number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {isEditing && (
                <div className="flex gap-2">
                  <Button type="submit" disabled={isPending}>
                    {isPending && <Icons.loader className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      form.reset();
                    }}
                    variant="outline"
                    disabled={isPending}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </form>
          </Form>
          {!isEditing && (
            <div className="mt-4">
              <Button
                type="button"
                onClick={() => setIsEditing(true)}
                variant="outline"
              >
                Edit Information
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    )
}

export default FormAccountInformation