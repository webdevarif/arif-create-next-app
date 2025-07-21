"use client";
import React, { useState, useEffect, useRef } from 'react';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/app/[locale]/lib/utils';

const FormAccountInformation = () => {
    const { data: session, update } = useSession();
    const [isPending, startTransition] = useTransition();
    const [isEditing, setIsEditing] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const form = useForm<AccountFormSchemaType>({
        resolver: zodResolver(accountFormSchema),
        defaultValues: {
          name: session?.user?.name || '',
          username: session?.user?.username || '',
          email: session?.user?.email || '',
          phone: session?.user?.phone || '',
          image: session?.user?.image || '',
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
          image: session.user.image || '',
        });
        setImagePreview(session.user.image || null);
      }
    }, [session, form, isEditing]);

    const handleImageUpload = async (file: File) => {
      if (!file) return;

      console.log('[FORM] Starting image upload:', { name: file.name, size: file.size, type: file.type });

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        console.log('[FORM] Invalid file type:', file.type);
        toast.error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.');
        return;
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        console.log('[FORM] File too large:', file.size);
        toast.error('File size too large. Maximum size is 5MB.');
        return;
      }

      console.log('[FORM] File validation passed');

      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append('file', file);

        console.log('[FORM] Sending upload request...');
        const response = await fetch('/api/upload/avatar', {
          method: 'POST',
          body: formData,
        });

        console.log('[FORM] Response status:', response.status);
        const result = await response.json();
        console.log('[FORM] Response result:', result);

        if (result.success) {
          setImagePreview(result.url);
          form.setValue('image', result.url);
          toast.success('Image uploaded successfully!');
        } else {
          toast.error(result.error || 'Failed to upload image');
        }
      } catch (error) {
        console.error('[FORM] Upload error:', error);
        toast.error('Failed to upload image: ' + (error as Error).message);
      } finally {
        setIsUploading(false);
      }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        handleImageUpload(file);
      }
    };

    const handleDrop = (event: React.DragEvent) => {
      event.preventDefault();
      const file = event.dataTransfer.files[0];
      if (file) {
        handleImageUpload(file);
      }
    };

    const handleDragOver = (event: React.DragEvent) => {
      event.preventDefault();
    };

    const removeImage = () => {
      setImagePreview(null);
      form.setValue('image', '');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };

    const onSubmit = async (data: AccountFormSchemaType) => {
      console.log('submit');
      startTransition(async () => {
        try {
          const result = await updateProfileAction({
            name: data.name,
            username: data.username,
            phone: data.phone,
            image: data.image,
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

    const getInitials = () => {
      if (!session?.user?.name) return 'U';
      const initials = session.user.name.split(' ').map(name => name.charAt(0)).join('').toUpperCase();
      return initials;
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Profile Image Section */}
              <div className="space-y-4">
                <FormLabel>Profile Picture</FormLabel>
                <div className="flex items-center gap-6">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={imagePreview || session?.user?.image || ''} />
                    <AvatarFallback className="text-lg">{getInitials()}</AvatarFallback>
                  </Avatar>
                  
                  {isEditing && (
                    <div className="space-y-2">
                      <div
                        className={cn(
                          "border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-gray-400 transition-colors",
                          isUploading && "opacity-50 cursor-not-allowed"
                        )}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onClick={() => !isUploading && fileInputRef.current?.click()}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                          disabled={isUploading}
                        />
                        {isUploading ? (
                          <div className="flex items-center justify-center gap-2">
                            <Icons.loader className="h-4 w-4 animate-spin" />
                            <span>Uploading...</span>
                          </div>
                        ) : (
                          <div>
                            <Icons.upload className="h-6 w-6 mx-auto mb-2 text-gray-400" />
                            <p className="text-sm text-gray-600">
                              Click to upload or drag and drop
                            </p>
                            <p className="text-xs text-gray-500">
                              PNG, JPG, WebP up to 5MB
                            </p>
                          </div>
                        )}
                      </div>
                      
                      {imagePreview && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={removeImage}
                          className="w-full"
                        >
                          Remove Image
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>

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
              
              {/* Hidden field for image */}
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <input type="hidden" {...field} />
                )}
              />
              
              {isEditing && (
                <div className="flex gap-2">
                  <Button type="submit" disabled={isPending || isUploading}>
                    {isPending && <Icons.loader className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      form.reset();
                      setImagePreview(session?.user?.image || null);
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