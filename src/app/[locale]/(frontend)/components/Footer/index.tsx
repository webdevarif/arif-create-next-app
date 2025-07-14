'use client';
import React from 'react';
import { Link } from '@/app/[locale]/lib/navigation';
import BG from './footer-bg.svg';
import { Icons } from '@/components/icons';
import { Heading, Text } from '@/components/common/typography';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { FRONTEND_ROUTES } from '@/app/[locale]/lib/routes';
import { cn } from '@/app/[locale]/lib/utils';
import { usePathname } from '@/app/[locale]/lib/navigation';



const navigation = [
  { label: "হোম", handle: "home", url: FRONTEND_ROUTES.HOME },
  { label: "আমাদের সম্পর্কে", handle: "about-us", url: FRONTEND_ROUTES.ABOUT_US },
  { label: "ওয়ার্ডপ্রেস প্লাগিন", handle: "wordpress-plugins", url: FRONTEND_ROUTES.WORDPRESS_PLUGINS },
  { label: "প্রিমিয়াম", handle: "pricing", url: FRONTEND_ROUTES.PRICING },
  { label: "যোগাযোগ", handle: "contact", url: FRONTEND_ROUTES.CONTACT },
];

const Footer = () => {
  const pathname = usePathname();
  return (
    <footer className="footer pt-[60px] md:pt-[100px] pb-6 bg-cover bg-center" style={{ backgroundImage: `url('${BG.src}')` }}>
      <div className="container">

        {/* CONTACT */}
        <div className="flex flex-wrap justify-between gap-x-[32px] gap-y-[24px] mb-[40px]">
          <div className="grid__item">
            <div className="grid grid-cols-[40px_1fr] gap-x-[16px]">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-destructive text-destructive-foreground rounded-full">
                  <Icons.mapMarker className="w-6 h-6" />
                </div>
                <div className="flex flex-col">
                  <Heading as="h4" size="lg" className="text-destructive mb-1 uppercase">
                    Address
                  </Heading>
                  <Text size="base" className='text-background/75'>
                  চালাবন, উত্তরা, ঢাকা ১২৩০, <br />বাংলাদেশ
                  </Text>
                </div>
            </div>
          </div>
          <div className="grid__item">
            <div className="grid grid-cols-[40px_1fr] gap-x-[16px]">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-destructive text-destructive-foreground rounded-full">
                  <Icons.calling className="w-6 h-6" />
                </div>
                <div className="flex flex-col">
                  <Heading as="h4" size="lg" className="text-destructive mb-1 uppercase">
                    Support Phone
                  </Heading>
                  <Text size="base" className='text-background/75'>
                    +880 1743 632 972
                  </Text>
                  <Text size="base" className='text-background/75'>
                    +880 1857 323 271
                  </Text>
                </div>
            </div>
          </div>
          <div className="grid__item">
            <div className="grid grid-cols-[40px_1fr] gap-x-[16px]">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-destructive text-destructive-foreground rounded-full">
                  <Icons.email className="w-6 h-6" />
                </div>
                <div className="flex flex-col">
                  <Heading as="h4" size="lg" className="text-destructive mb-1 uppercase">
                    Support Email
                  </Heading>
                  <Text size="base" className='text-background/75'>
                    info@nipunbebsa.com
                  </Text>
                </div>
            </div>
          </div>
        </div>

        {/* BOX */}
        <div className="bg-[#013228] border border-background/10 text-success-foreground rounded-2xl">
          <div className="grid grid-cols-1 md:grid-cols-[4fr_8fr] items-center gap-x-[32px] gap-y-[16px] p-4 lg:p-6 xl:p-10">
            <div className="grid__item">
              <Image src="/images/logo-dark.svg" width={200} height={45} alt="logo" />
            </div>
            <div className="grid__item">
              <Text size="base" className='text-background/75'>
              নিপুন ব্যবসা—একটি উন্নত সফটওয়্যার সমাধান যা বাংলাদেশের ব্যবসায়ীদের জন্য তৈরি! এই প্ল্যাটফর্মে আপনি রিয়েল-টাইমে অর্ডার ট্র্যাক ও পরিচালনা করতে পারবেন, কাস্টমার তথ্য সংরক্ষণ করে ক্রয় প্রবণতা বিশ্লেষণ করবেন, এবং স্টিডফাস্ট ও পাঠাও-এর মতো স্থানীয় কুরিয়ার সেবার সাথে সংযোগ স্থাপন করবেন। আমাদের এআই-চালিত ইনসাইটস ফিচারটি প্রো প্ল্যান ও তার উপরে অর্ডারের ঝুঁকি মূল্যায়ন করে আপনাকে সঠিক সিদ্ধান্ত নিতে সাহায্য করে, যা আপনার ব্যবসাকে আরও নিরাপদ ও কার্যকর করে তুলবে।
              </Text>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-x-[32px] gap-y-[16px] items-center p-4 lg:px-6 xl:px-10 border-t border-background/10">
            <div className="grid__item">
              <ul className="flex flex-wrap gap-x-[16px] gap-y-[8px]">
                {navigation.map((item) => (
                  <li key={item.handle}>
                    <Link href={item.url} className={cn(`text-background text-nowrap hover:text-destructive transition-colors`, pathname === item.url && "text-destructive")}>
                      {item.label}
                  </Link>
                </li>
                ))}
              </ul>
            </div>
            <div className="grid__item">
              <ul className="flex gap-x-[16px]">
                <li>
                  <Button variant="outline" size="icon" className='border-background/10' asChild>
                    <Link href="/" className="bg-transparent">
                      <Icons.email className="w-6 h-6" />
                    </Link> 
                  </Button>
                </li>
                <li>
                  <Button variant="outline" size="icon" className='border-background/10' asChild>
                    <Link href="/" className="bg-transparent">
                      <Icons.calling className="w-6 h-6" />
                    </Link> 
                  </Button>
                </li>
                <li>
                  <Button variant="outline" size="icon" className='border-background/10' asChild>
                    <Link href="/" className="bg-transparent">
                      <Icons.calling className="w-6 h-6" />
                    </Link> 
                  </Button>
                </li>
                <li>
                  <Button variant="outline" size="icon" className='border-background/10' asChild>
                    <Link href="/" className="bg-transparent">
                      <Icons.mapMarker className="w-6 h-6" />
                    </Link> 
                  </Button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* COPYRIGHT */}
        <Text size="sm" className="text-center text-background/75 border-t border-background/10 pt-6 mt-10 md:mt-20">
          Copyright © 2025 Nipun Bebsa. All rights reserved.
        </Text>
      </div>
    </footer>
  )
}

export default Footer;