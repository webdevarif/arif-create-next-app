import { SessionProvider } from "next-auth/react";
import {ReactNode} from 'react';
import { auth } from "@/lib/auth";
import Header from "./components/Header";
import ThemeColors from "./components/theme-colors";
import Footer from "./components/Footer";

type Props = {
    children?: ReactNode;
};

export default async function DashboardLayout({ children }: Props) {
    const session = await auth();

    return (
        <SessionProvider session={session}>
            <ThemeColors />
            <Header />
            <div className="min-h-[30vh]">
                {children}
            </div>
            <Footer />
        </SessionProvider>
    );
}
