import {ReactNode} from 'react';
import {
    SidebarInset,
    SidebarProvider,
  } from "@/components/ui/sidebar";
import Header from "@/app/[locale]/(dashboard)/_components/header";
import AppSidebar from "@/components/app-sidebar";
import Navbar from '@/components/app-sidebar/navbar';
import { getDashboardMenusByKeys } from '@/lib/routes';
import { cn } from '@/lib/utils';

type Props = {
    children?: ReactNode;
    sidebarFooter?: ReactNode;
    className?: string;
};

export default function DashLayout({ children, sidebarFooter, className }: Props) {
    const dashMenus = getDashboardMenusByKeys();
    
    return (
        <SidebarProvider
        style={
            {
            "--sidebar-background": "198.75 57.14% 10.98%",
            "--sidebar-width": "17rem",
            "--header-height": "4rem",
            } as React.CSSProperties
        }>
            <AppSidebar 
                variant="sidebar" 
                className="text-white"
                footer={sidebarFooter}
            >
                <Navbar menus={dashMenus} />
            </AppSidebar>

            <SidebarInset className={cn("bg-background", className)}>
                <Header />
                <div className="p-4 xl:p-8">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
