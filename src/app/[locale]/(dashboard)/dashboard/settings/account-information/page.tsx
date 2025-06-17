import FormAccountInfo from '@/components/auth/form-account-info';
import React from 'react'

const AccountInformationPage = () => {
    return (
        <div>
            <h2 className="text-lg font-semibold md:text-2xl mb-6">Account Information</h2>
            <div className="max-w-[400px]">
                <FormAccountInfo />
            </div>
        </div>
    )
}

export default AccountInformationPage;