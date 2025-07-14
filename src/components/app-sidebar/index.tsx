"use client"
import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Link } from "@/app/[locale]/lib/navigation";
import Image from "next/image";
import { ReactNode } from "react";
import { SmoothScrollbar } from "@/components/common/smooth-scrollbar";
import { DASHBOARD_ROUTES } from "@/app/[locale]/lib/routes";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  children?: ReactNode;
  footer?: ReactNode;
}

const AppSidebar = ({ children, footer, ...props }: AppSidebarProps) => {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="ps-[32px] pt-[32px] pb-[40px]">
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href={DASHBOARD_ROUTES.DASHBOARD.url} className="inline-flex [&_>img]:max-w-[180px] [&_>img]:w-auto [&_>img]:max-h-[45px]">
              <Image src="/images/logo-dark.svg" width={200} height={45} alt="logo" />
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="no-scrollbar">
        <SmoothScrollbar 
          className="h-full"
          options={{
            duration: 1.5,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 0.8,
            smoothTouch: true,
            touchMultiplier: 1.5,
          }}
        >
          {children}
        </SmoothScrollbar>
      </SidebarContent>
      {footer && (
        <SidebarFooter>
          {footer}
        </SidebarFooter>
      )}
    </Sidebar>
  )
}

export default AppSidebar;