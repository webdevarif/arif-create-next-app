import {ReactNode} from 'react';
import {
    SidebarInset,
    SidebarProvider,
  } from "@/components/ui/sidebar";
import Header from "@/app/[locale]/(dashboard)/_components/header";
import AppSidebar from "@/components/app-sidebar";
import { getDashboardMenusByKeys } from '@/lib/routes';
import Navbar from '@/components/app-sidebar/navbar';

type Props = {
    storeId: number;
    children?: ReactNode;
    sidebarFooter?: ReactNode;
};

export default async function StoreLayout({ children, sidebarFooter, storeId }: Props) {
    const dashMenus = getDashboardMenusByKeys(["STORE_DASHBOARD", "STORE_ORDERS", "STORE_CUSTOMERS", "STORE_BLACKLIST",  "STORE_ABANDONED", "STORE_FRAUD_CHECK", "SETTINGS"],  `/dashboard/${storeId}`);

    return (
        <SidebarProvider
        style={
            {
            "--sidebar-background": "198.75 57.14% 10.98%",
            "--sidebar-width": "17rem",
            "--header-height": "4rem",
            } as React.CSSProperties
        }
            >
            <AppSidebar 
                variant="sidebar" 
                className="text-white"
                footer={sidebarFooter}
            >
                <Navbar menus={dashMenus} />
            </AppSidebar>

            <SidebarInset className="bg-background">
                <Header />
                <div className="p-4 xl:p-8">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
