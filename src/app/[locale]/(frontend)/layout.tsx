import { SessionProvider } from "next-auth/react";
import {ReactNode} from 'react';
import { auth } from "@/app/[locale]/lib/auth";
import Header from "./components/Header";
import Footer from "./components/Footer";

type Props = {
    children?: ReactNode;
};

export default async function DashboardLayout({ children }: Props) {
    const session = await auth();
    return (
        <SessionProvider session={session}>
            <Header />
            <div className="min-h-[70vh]">
                {children}
            </div>
            <Footer />
        </SessionProvider>
    );
}
