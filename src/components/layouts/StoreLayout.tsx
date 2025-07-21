import {ReactNode} from 'react';
import {
    SidebarInset,
    SidebarProvider,
  } from "@/components/ui/sidebar";
import Header from "@/app/[locale]/(dashboard)/_components/header";
import AppSidebar from "@/components/app-sidebar";
import { getDashboardMenusByKeys } from '@/app/[locale]/lib/routes';
import Navbar from '@/components/app-sidebar/navbar';
import { useTranslations } from 'next-intl';
import { cn } from '@/app/[locale]/lib/utils';
import { Heading } from '../common/typography';

type Props = {
    storeId: number;
    children?: ReactNode;
    sidebarFooter?: ReactNode;
    className?: string;
    pageTitle?: string;
    titleRightAction?: ReactNode;
};

export default function StoreLayout({ children, sidebarFooter, storeId, className, pageTitle, titleRightAction }: Props) {
    const t = useTranslations();
    const dashMenus = getDashboardMenusByKeys(t, ["STORE_DASHBOARD", "STORE_ORDERS", "STORE_CUSTOMERS", "STORE_BLACKLIST",  "STORE_ABANDONED", "STORE_FRAUD_CHECK", "STORE_AI_CHAT", "STORE_SETTINGS"],  `/dashboard/${storeId}`);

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

            <SidebarInset className={cn('bg-background', className)}>
                <Header />
                
                {pageTitle && (
                    <div className="border-b border-border p-4 xl:px-6 flex flex-wrap justify-between items-center">
                        <Heading as="h3" size="xl">
                            {pageTitle}
                        </Heading>
                        {titleRightAction && titleRightAction}
                    </div>
                )}
                <div className="content-wrapper">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
