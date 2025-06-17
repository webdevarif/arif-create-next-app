import { CiCircleCheck } from "react-icons/ci";
import React from 'react';

interface FormSuccessProps {
    message?: string;
}

export const AlertSuccess = ({
    message,
}: FormSuccessProps) => {
    if(!message) return null;

    return (
        <div className="bg-emerald-500/10 p-3 rounded-md flex items-center gap-x-2 text-sm text-emerald-500">
            <CiCircleCheck className="h-6 w-6"/>
            <p>{ message }</p>
        </div>
    )
}

export default AlertSuccess;