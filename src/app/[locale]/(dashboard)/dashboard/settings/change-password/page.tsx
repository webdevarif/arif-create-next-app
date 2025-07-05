import FormChangePassword from '@/components/auth/form-change-password';
import DashLayout from '@/components/layouts/DashLayout';
import MenuCard from '@/components/app-sidebar/menu-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import React from 'react'

const ChangePasswordPage = () => {
    return (
        <DashLayout
            sidebarFooter={<MenuCard />}
        >
            <div className="space-y-6">
                <div>
                    <h2 className="text-lg font-semibold md:text-2xl mb-2">Change Password</h2>
                    <p className="text-muted-foreground">Update your account password to keep it secure.</p>
                </div>

                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle>Password Settings</CardTitle>
                        <CardDescription>
                            Enter your current password and choose a new one.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FormChangePassword />
                    </CardContent>
                </Card>
            </div>
        </DashLayout>
    )
}

export default ChangePasswordPage;