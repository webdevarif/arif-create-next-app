"use client";

import React from 'react';
import DashLayout from '@/components/layouts/DashLayout';
import MenuCard from '@/components/app-sidebar/menu-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import FormChangePassword from '@/components/auth/form-change-password';
import FormAccountInfo from '@/components/auth/form-account-info';

const Settings = () => {
    return (
        <DashLayout
            sidebarFooter={<MenuCard />}
        >
            <div className="space-y-6">
                <div>
                    <h2 className="text-lg font-semibold md:text-2xl mb-2">Settings</h2>
                    <p className="text-muted-foreground">Manage your account settings and preferences.</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Account Settings</CardTitle>
                        <CardDescription>
                            Update your account information and security settings.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs defaultValue="account" className="w-full">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="account">Account Information</TabsTrigger>
                                <TabsTrigger value="change-password">Change Password</TabsTrigger>
                            </TabsList>
                            <TabsContent value="account" className="mt-6">
                                <div className="max-w-md">
                                    <FormAccountInfo />
                                </div>
                            </TabsContent>
                            <TabsContent value="change-password" className="mt-6">
                                <div className="max-w-md">
                                    <FormChangePassword />
                                </div>
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </DashLayout>
    )
}

export default Settings;