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
import { Icons } from '@/components/icons';
import LangChanger from '@/app/[locale]/_components/common/lang-switcher';
import { signOut } from 'next-auth/react';
import { ThemeChanger } from '@/app/[locale]/_components/common/theme-changer';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const Header = () => {
    const user = useCurrentUser();
    const [isLoggingOut, setIsLoggingOut] = React.useState(false);

    const handleLogout = async () => {
        if (isLoggingOut) return; // Prevent multiple clicks
        
        setIsLoggingOut(true);
        console.log('[Header] Starting logout process...');
        
        try {
            console.log('[Header] Calling signOut...');
            const result = await signOut({
                callbackUrl: '/login',
                redirect: false
            });
            console.log('[Header] signOut result:', result);
            
            // If signOut was successful, redirect manually
            if (result?.url) {
                window.location.href = result.url;
            } else {
                // Fallback redirect
                window.location.href = '/login';
            }
        } catch (error) {
            console.error('[Header] Logout error:', error);
            toast.error('Failed to logout. Please try again.');
            setIsLoggingOut(false);
        }
    }
    
    const getInitials = () => {
        if (!user) return 'U';
        const initials = user.name?.split(' ').map(name => name.charAt(0)).join('').toUpperCase() || 'U';
        return initials;
    };

    return (
        <header className='flex bg-primary-foreground h-[56px] items-center gap-4 border-b px-4 lg:px-6'>
            <div className='inline-flex items-center gap-2'>
                <SidebarTrigger className="-ml-1" />
                <Button
                    variant={'outline'}
                    size={'icon'}
                    className='h-9 w-9'
                >
                    <Icons.ai className="h-5 w-5" />
                    <span className="sr-only">Toggle AI</span>
                </Button>
                <Button
                    variant={'outline'}
                    size={'icon'}
                    className='h-9 w-9 relative'
                >
                    <Icons.bell className="h-5 w-5" />
                    <Badge
                        className="h-5 min-w-5 rounded-full px-1 text-xs tabular-nums absolute -top-2 -right-2"
                        variant="destructive"
                        >
                        9+
                    </Badge>
                    <span className="sr-only">Toggle notifications</span>
                </Button>
                <ThemeChanger variant='dropdown' />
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
                        <DropdownMenuItem 
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                        >
                            {isLoggingOut ? 'Logging out...' : 'Logout'}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
};

export default Header;
