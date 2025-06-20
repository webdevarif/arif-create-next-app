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
import { Icons } from '@/lib/icons';

const Header = () => {
    const user = useCurrentUser();
    
    const getInitials = () => {
        if (!user) return 'U';
        const first = user.first_name?.charAt(0) || '';
        const last = user.last_name?.charAt(0) || '';
        return (first + last).toUpperCase();
    };

    return (
        <header className='flex h-[56px] items-center gap-4 border-b bg-muted/40 px-4 lg:px-6'>
            <div className='inline-flex items-center gap-2'>
                <SidebarTrigger className="-ml-1" />
                <Button
                    variant={'outline'}
                    size={'icon'}
                    className='h-8 w-8'
                >
                    <Icons.message className="h-5 w-5" />
                    <span className="sr-only">Toggle Messages</span>
                </Button>
                <Button
                    variant={'outline'}
                    size={'icon'}
                    className='h-8 w-8'
                >
                    <Icons.bell className="h-5 w-5" />
                    <span className="sr-only">Toggle notifications</span>
                </Button>
            </div>
            <div className='ms-auto'>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Avatar className='h-8 w-8'>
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
                        {/* <DropdownMenuItem onClick={() => onClickLogout()}>Logout</DropdownMenuItem> */}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
};

export default Header;
