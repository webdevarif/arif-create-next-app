import {ReactNode} from 'react';
import {
    SidebarInset,
    SidebarProvider,
  } from "@/components/ui/sidebar";
import Header from "@/app/[locale]/(dashboard)/_components/header";
import AppSidebar from "@/components/app-sidebar";
import Navbar from '@/components/app-sidebar/navbar';
import { getDashboardMenusByKeys } from '@/app/[locale]/lib/routes';
import { cn } from '@/app/[locale]/lib/utils';
import { useTranslations } from 'next-intl';
import { Heading } from '../common/typography';

type Props = {
    children?: ReactNode;
    sidebarFooter?: ReactNode;
    className?: string;
    pageTitle?: string;
    titleRightAction?: ReactNode;
};

export default function DashLayout({ children, sidebarFooter, className, pageTitle, titleRightAction }: Props) {
    const t = useTranslations();
    const dashMenus = getDashboardMenusByKeys(t);
    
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
