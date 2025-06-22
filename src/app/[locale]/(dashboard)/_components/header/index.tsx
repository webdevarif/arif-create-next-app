"use client";
import React from 'react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCurrentUser } from '@/hooks/useAuth';
import Link from 'next/link';
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Icons } from '@/components/common/icons';
import { ThemeToggle } from '@/app/[locale]/_components/common/theme-toggle';
import LangChanger from '@/app/[locale]/_components/common/lang-switcher';
import { signOut } from 'next-auth/react';


const Header = () => {
    const user = useCurrentUser();

    const handleLogout = () => {
        signOut();
    }
    
    const getInitials = () => {
        if (!user) return 'U';
        const first = user.first_name?.charAt(0) || '';
        const last = user.last_name?.charAt(0) || '';
        return (first + last).toUpperCase();
    };

    return (
        <header className='flex bg-white h-[56px] items-center gap-4 border-b bg-muted/40 px-4 lg:px-6'>
            <div className='inline-flex items-center gap-2'>
                <SidebarTrigger className="-ml-1" />
                <Button
                    variant={'outline'}
                    size={'icon'}
                    className='h-9 w-9'
                >
                    <Icons.message className="h-5 w-5" />
                    <span className="sr-only">Toggle Messages</span>
                </Button>
                <Button
                    variant={'outline'}
                    size={'icon'}
                    className='h-9 w-9'
                >
                    <Icons.bell className="h-5 w-5" />
                    <span className="sr-only">Toggle notifications</span>
                </Button>
                <ThemeToggle variant='toggle' />
                <LangChanger />
            </div>
            <div className='ms-auto'>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Avatar className='h-9 w-9'>
                            <AvatarImage src={user?.image ?? ''} />
                            <AvatarFallback>{getInitials()}</AvatarFallback>
                        </Avatar>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>My Account</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild><Link href={'/settings'}>Settings</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href={'/'}>Support</Link></DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleLogout()}>Logout</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
};

export default Header;
