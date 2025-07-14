import { SessionProvider } from "next-auth/react";
import {ReactNode} from 'react';
import { auth } from "@/app/[locale]/lib/auth";
type Props = {
    children?: ReactNode;
};

export default async function DashboardLayout({ children }: Props) {
    const session = await auth();

    return (
        <SessionProvider session={session}>
            {children}
        </SessionProvider>
    );
}
