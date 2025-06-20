// src/app/[locale]/_components/forms/storeForms/AddStore.tsx
'use client';

import React, { useState, FormEvent, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Icons } from '@/lib/icons';
import { toast } from 'sonner';
import { useStore } from '@/hooks/useStore';
import Error from '@/app/[locale]/_components/common/error';
import Loading from '@/app/[locale]/_components/common/loading';
import Success from '@/app/[locale]/_components/common/success';

const AddStoreForm: React.FC = () => {
    const [url, setUrl] = useState("");
    const [name, setName] = useState("");
    const { createStore, isCreating, createError, resetCreate } = useStore();
    const [isSuccess, setIsSuccess] = useState(false);

    // Effect to show toast on error
    useEffect(() => {
        if (createError) {
            toast.error("Failed to add site", { description: createError.message });
        }
    }, [createError]);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setIsSuccess(false);

        const result = await createStore({ url, name: name || undefined });
        
        if (result) {
            toast.success("Site added successfully!");
            setUrl("");
            setName("");
            setIsSuccess(true);
        }
    };

    // Show loading state
    if (isCreating) {
        return (
            <Loading
                type="spinner"
                title="Adding site..."
                message="Please wait while we connect your store"
                variant="primary"
            />
        );
    }

    // Show success state
    if (isSuccess) {
        return (
            <Success
                title="Site added successfully!"
                message="Your store has been connected and is ready to use."
                onAction={() => setIsSuccess(false)}
                actionText="Add Another Site"
                showAction={true}
            />
        );
    }

    // Show error state, which allows retrying by resetting the form state
    if (createError) {
        return (
            <Error
                title="Failed to add site"
                message={createError.message}
                onRetry={() => resetCreate()}
            />
        );
    }

    // Show form
    return (
        <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                    <Label htmlFor="url">Site URL</Label>
                    <Input
                        id="url"
                        name="url"
                        type="url"
                        placeholder="https://example.com"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        required
                    />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="name">Site Name (Optional)</Label>
                    <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="My Store"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <p className="text-sm text-muted-foreground">
                        Leave empty to use the domain name automatically
                    </p>
                </div>
            </div>
            <Button type="submit" className="w-full" disabled={isCreating}>
                {isCreating ? (
                    <>
                        <Icons.loader className="mr-2 h-4 w-4 animate-spin" />
                        Adding Site...
                    </>
                ) : (
                    'Add Site'
                )}
            </Button>
        </form>
    );
};

export default AddStoreForm;