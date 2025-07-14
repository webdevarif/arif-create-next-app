"use client";

import { ReactNode } from 'react'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '../ui/sidebar';
import { Link } from '@/app/[locale]/lib/navigation';
import { usePathname } from 'next/navigation';
import { cn } from '@/app/[locale]/lib/utils';
import { removeLocalePrefix } from '@/app/[locale]/lib/utils';

interface NavbarProps {
  menus: {
    id: number;
    url: string;
    icon: ReactNode;
    name: string;
  }[];
}

const Navbar = ({ menus }: NavbarProps) => {
  const pathname = usePathname();
  const pathUrl = removeLocalePrefix(pathname);

  return (
    <SidebarMenu className='gap-[2px]'>
      {menus.map((menuItem) => {
        const isActive = pathUrl === menuItem.url;
        
        return (
          <SidebarMenuItem key={menuItem.id}>
            <SidebarMenuButton 
              isActive={isActive}
              tooltip={menuItem.name}
              asChild
              style={{
                  "--sidebar-accent": "transparent",
                } as React.CSSProperties
              }
            >
              <Link 
                href={menuItem.url}
                className={cn(
                  "flex rounded-none px-[32px] py-[16px] !text-lg items-center gap-2 w-full border-s-[4px] border-transparent text-white h-[52px] transition-all duration-300 !text-white hover:bg-primary-gradient hover:text-white hover:border-s-[#205A52]",
                  isActive && "border-s-[#205A52] !bg-primary-gradient"
                )}
              >
                <span className="flex items-center justify-center w-5 h-5">
                  {menuItem.icon}
                </span>
                <span className="font-normal">{menuItem.name}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  )
}

export default Navbar;