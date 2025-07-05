import FormAccountInfo from '@/components/auth/form-account-info';
import DashLayout from '@/components/layouts/DashLayout';
import MenuCard from '@/components/app-sidebar/menu-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import React from 'react'

const AccountInformationPage = () => {
    return (
        <DashLayout
            sidebarFooter={<MenuCard />}
        >
            <div className="space-y-6">
                <div>
                    <h2 className="text-lg font-semibold md:text-2xl mb-2">Account Information</h2>
                    <p className="text-muted-foreground">Update your personal account details and preferences.</p>
                </div>

                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle>Account Details</CardTitle>
                        <CardDescription>
                            Update your personal information and contact details.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FormAccountInfo />
                    </CardContent>
                </Card>
            </div>
        </DashLayout>
    )
}

export default AccountInformationPage;