import FormChangePassword from '@/components/auth/form-change-password';
import React from 'react'

const ChangePasswordPage = () => {
    return (
        <div>
            <h2 className="text-lg font-semibold md:text-2xl mb-6">Change Password</h2>
            <div className="max-w-[400px]">
                <FormChangePassword />
            </div>
        </div>
    )
}

export default ChangePasswordPage;