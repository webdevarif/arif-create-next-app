import { CiCircleAlert } from "react-icons/ci";
import React from 'react';

interface FormErrorProps {
    message?: string;
}

export const AlertError = ({
    message,
}: FormErrorProps) => {
    if(!message) return null;

    return (
        <div className="bg-destructive/10 p-3 rounded-md flex items-center gap-x-2 text-sm text-destructive">
            <CiCircleAlert className="h-6 w-6"/>
            <p>{ message }</p>
        </div>
    )
}

export default AlertError;