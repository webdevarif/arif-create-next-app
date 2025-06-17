"use client";

import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from '@radix-ui/react-label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import FormChangePassword from '@/components/auth/form-change-password';

const Settings = () => {
    return (
        <div>
            <h2 className="text-lg font-semibold md:text-2xl mb-6">Settings</h2>

            <div>
                <Tabs defaultValue="account" className="w-[400px]">
                    <TabsList className='w-full'>
                        <TabsTrigger className='flex-grow' value="account">Account Info</TabsTrigger>
                        <TabsTrigger className='flex-grow' value="account-2">Account Info</TabsTrigger>
                        <TabsTrigger className='flex-grow' value="change-password">Change Password</TabsTrigger>
                    </TabsList>
                    <TabsContent value="account">Make changes to your account here.</TabsContent>
                    <TabsContent value="account-2">Make changes to your account here.</TabsContent>
                    <TabsContent value="change-password">
                        <FormChangePassword />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}

export default Settings;