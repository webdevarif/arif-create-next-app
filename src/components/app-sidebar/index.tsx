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
import { Link } from "@/lib/navigation";
import Image from "next/image";
import { ReactNode } from "react";
import { SmoothScrollbar } from "@/components/common/smooth-scrollbar";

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
            <Link href="#" className="inline-flex">
              <Image src="/images/logo.svg" width={150} height={32} alt="logo" />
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