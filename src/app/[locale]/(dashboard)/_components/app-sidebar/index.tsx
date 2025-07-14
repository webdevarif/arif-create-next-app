"use client"
import * as React from "react";
import { cn } from '@/app/[locale]/lib/utils';
import { removeLocalePrefix } from '@/app/[locale]/lib/utils';
import { usePathname } from 'next/navigation';
import {
  IconAlertCircle,
  IconCamera,
  IconChartBar,
  IconDatabase,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconListDetails,
  IconPackage,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
  IconWorld,
} from "@tabler/icons-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavMain } from "./nav-main";
import { Button } from "@/components/ui/button";
import { dashboardMenu, storeMenu } from './menus';
import { Link } from "@/app/[locale]/lib/navigation";
import Image from "next/image";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const isStorePage = pathname.match(/\/dashboard\/s\/\d+/);
  const menuItems = isStorePage ? storeMenu : dashboardMenu;

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="ps-[32px] pt-[32px] pb-[40px]">
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="#" className="inline-flex">
              <Image src="/images/logo.svg" width={158} height={32} alt="logo" />
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={menuItems} />
      </SidebarContent>
      <SidebarFooter>
          <div className="mt-auto">
            <div className="rounded-xl border bg-card text-card-foreground shadow">
              <div className="flex flex-col space-y-1.5 p-2 pt-0 md:p-4">
                <h3 className="font-semibold leading-none tracking-tight">Upgrade to Pro</h3>
                <p className="text-sm text-muted-foreground">Unlock all features and get unlimited access to our support team.</p>
              </div>
              <div className="p-2 pt-0 md:p-4 md:pt-0">
                <Button variant={'default'}>Upgrade</Button>
              </div>
            </div>
          </div>
      </SidebarFooter>
    </Sidebar>
  )
}