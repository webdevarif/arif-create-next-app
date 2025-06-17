import {ReactNode} from 'react';

type Props = {
    children?: ReactNode;
};

export default function AuthLayout({ children }: Props) {
    return (
        <div className='h-full flex flex-col justify-center'>
            <div className="container max-w-[500px]">
                <div className="border p-8 rounded">
                    {children}
                </div>
            </div>
        </div>
    );
}
