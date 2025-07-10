// index.ts
"use client";
import React, { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu } from 'lucide-react';
import { FRONTEND_ROUTES } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Icons } from '@/components/common/icons';

const Header: React.FC = () => {
    const [isOpen, setIsOpen] = React.useState(false);
    const headerRef = useRef<HTMLHeadElement>(null);
    // Store timeout ref to clean up on unmount
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    // Safe default for SSR
    const [paddingTop, setPaddingTop] = useState('2rem');

    useEffect(() => {
        const handleResize = () => {
            setPaddingTop(window.innerWidth >= 768 ? '2rem' : '0');
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const onScroll = () => {
            if (!headerRef.current) return;
            // Only apply sticky on desktop (md: 768px and up)
            if (window.innerWidth >= 768) {
                if (window.scrollY > 250) {
                    headerRef.current.classList.remove('sticky-animate-out');
                    headerRef.current.classList.add('sticky-animate');
                } else {
                    if (headerRef.current.classList.contains('sticky-animate')) {
                        headerRef.current.classList.remove('sticky-animate');
                        headerRef.current.classList.add('sticky-animate-out');
                        if (timeoutRef.current) clearTimeout(timeoutRef.current);
                        timeoutRef.current = setTimeout(() => {
                            if (headerRef.current) {
                                headerRef.current.classList.remove('sticky-animate-out');
                                // Ensure correct padding after animation
                                if (window.innerWidth >= 768) {
                                    headerRef.current.style.paddingTop = '2rem';
                                } else {
                                    headerRef.current.style.paddingTop = '0';
                                }
                            }
                        }, 500);
                    }
                }
            } else {
                // On mobile, always reset to non-sticky state
                headerRef.current.classList.remove('sticky-animate');
                headerRef.current.classList.remove('sticky-animate-out');
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        onScroll();
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const navigation = [
        { label: "হোম", handle: "home", url: FRONTEND_ROUTES.HOME },
        { label: "আমাদের সম্পর্কে", handle: "about-us", url: FRONTEND_ROUTES.ABOUT_US },
        { label: "ওয়ার্ডপ্রেস প্লাগিন", handle: "wordpress-plugins", url: FRONTEND_ROUTES.WORDPRESS_PLUGINS },
        { label: "প্রিমিয়াম", handle: "pricing", url: FRONTEND_ROUTES.PRICING },
        { label: "যোগাযোগ", handle: "contact", url: FRONTEND_ROUTES.CONTACT },
    ];

    const handleNavigationClick = () => {
        setIsOpen(false);
    };

    return (
        <header
            ref={headerRef}
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                zIndex: 10,
                borderBottomWidth: '1px',
                borderColor: 'transparent',
                background: 'transparent',
                paddingTop,
                transform: 'translateY(0)',
                transition: 'none',
                willChange: 'transform, padding-top, border-color, backdrop-filter',
            }}
        >
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link href={FRONTEND_ROUTES.HOME} className="flex items-center space-x-2">
                            <Image 
                                src="/images/logo-light.svg" 
                                alt="logo" 
                                width={220} 
                                height={40}
                                className="h-10 w-auto"
                            />
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center space-x-8">
                        {navigation.map((item) => (
                            <Link
                                key={item.handle}
                                href={item.url}
                                className="text-base font-medium transition-colors hover:text-primary relative group"
                            >
                                {item.label}
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full"></span>
                            </Link>
                        ))}
                    </nav>



                    {/* Desktop Auth Buttons */}
                    <div className="hidden md:flex items-center space-x-3">
                        <Button className="bg-[#F57141] hover:bg-[#F57141]/90 rounded-full min-w-[120px]" asChild>
                            <Link href={FRONTEND_ROUTES.LOGIN}>লগ ইন</Link>
                        </Button>
                        <Button className="bg-[#205A52] hover:bg-[#205A52]/90 rounded-full min-w-[120px]" asChild>
                            <Link href={FRONTEND_ROUTES.REGISTER}>রেজিস্টার</Link>
                        </Button>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <Sheet open={isOpen} onOpenChange={setIsOpen}>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-muted">
                                    <Icons.menuBar />
                                    <span className="sr-only">Toggle menu</span>
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                                {/* Top row: logo and close button */}
                                <div className="flex items-center justify-between mb-2">
                                    <SheetTitle className="flex items-center space-x-2 p-0 m-0">
                                        <Image 
                                            src="/images/logo-light.svg" 
                                            alt="logo" 
                                            width={220} 
                                            height={40}
                                            className="h-10 w-auto"
                                        />
                                    </SheetTitle>
                                </div>
                                
                                <div className="mt-6 space-y-3">
                                    {/* Mobile Navigation */}
                                    <nav className="space-y-0">
                                        <h3 className="text-base pb-2 font-medium text-muted-foreground">নেভিগেশন</h3>
                                        {navigation.map((item) => (
                                            <Link
                                                key={item.handle}
                                                href={item.url}
                                                onClick={handleNavigationClick}
                                                className="block text-lg font-medium transition-colors hover:text-primary py-2 px-0 rounded-md hover:bg-muted"
                                            >
                                                {item.label}
                                            </Link>
                                        ))}
                                    </nav>
                                    
                                    <Separator />
                                    
                                    {/* Mobile Auth Buttons */}
                                    <div className="space-y-2">
                                        <h3 className="text-base font-medium text-muted-foreground">অ্যাকাউন্ট</h3>
                                        <div className="space-y-2">
                                            <Button className="w-full justify-start text-base py-2 bg-[#F57141] hover:bg-[#F57141]/90 rounded-full min-w-[120px]" asChild>
                                                <Link href={FRONTEND_ROUTES.LOGIN} onClick={handleNavigationClick}>
                                                    লগ ইন
                                                </Link>
                                            </Button>
                                            <Button className="w-full justify-start text-base py-2 bg-[#205A52] hover:bg-[#205A52]/90 rounded-full min-w-[120px]" asChild>
                                                <Link href={FRONTEND_ROUTES.REGISTER} onClick={handleNavigationClick}>
                                                    রেজিস্টার
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
