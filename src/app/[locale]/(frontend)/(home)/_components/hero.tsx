'use client';
import React, { useRef, useEffect } from 'react'
import { Heading, Text } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import DESKTOPLIGHT from './hero-desktop-light.svg';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const Hero = () => {
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bannerRef.current) return;

    // Create the scroll-triggered scaling animation
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: bannerRef.current,
        start: "top 90%", // Start when top of banner hits 90% from top of viewport
        end: "bottom 50%", // End when bottom of banner hits 10% from top of viewport
        scrub: 1, // Smooth scrubbing effect
        markers: false, // Set to true for debugging
      }
    });

    // Set initial scale to 0.9
    gsap.set(bannerRef.current, { scale: 0.9 });

    // Animate scale from 0.9 to 1
    tl.to(bannerRef.current, {
      scale: 1,
      duration: 1,
      ease: "power2.out"
    });

    // Cleanup function
    return () => {
      if (tl.scrollTrigger) {
        tl.scrollTrigger.kill();
      }
      tl.kill();
    };
  }, []);

  return (
    <section className='relative overflow-hidden pt-[7.5rem] md:pt-40 pb-10 md:pb-20'>
      <div className="absolute top-0 z-0 inset-x-0 block bg-gradient-to-t from-success/10 to-transparent h-[540px] sm:h-[738px] lg:h-[878px] overflow-hidden rounded-b-3xl sm:rounded-b-[32px] lg:rounded-b-[40px]"></div>
      <div className="container relative z-[1]">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="border border-success/15 bg-success/10 text-success text-sm font-medium uppercase px-4 py-2 rounded-full inline-flex items-center gap-x-2 py-[10px] font-normal mb-3">✦&nbsp;&nbsp; ব্যবসার পথে সহজ সমাধান &nbsp;&nbsp;✦</span>
          <Heading as="h1" size="6xl" className="text-gray-900 text-3xl font-hind-siliguri !leading-[1.3] mb-[30px]">আপনার ই-কমার্স ব্যবসা সহজ করুন <strong className="text-destructive">নিপুন ব্যবসা</strong> দিয়ে</Heading>
          <Text size="lg" className="text-gray-600">নিপুন ব্যবসা দিয়ে আপনার ই-কমার্স ব্যবসা সহজে পরিচালনা করুন। অর্ডার, কাস্টমার এবং কুরিয়ার ট্র্যাক করুন এআই-চালিত ইনসাইটস ও স্টিডফাস্ট-পাঠাও ইন্টিগ্রেশন সহ—ফ্রি প্ল্যান দিয়ে আজই শুরু করে ব্যবসা বাড়ান!</Text>

          <Button type="button" variant="success" size="lg" className="mt-6 text-base tracking-wide uppercase rounded-full min-w-[16rem]">ফ্রি শুরু করুন</Button>
        </div>

        <div ref={bannerRef} className="relative transform-gpu">
          <Image src={DESKTOPLIGHT} alt="Hero" className="w-full h-full border-[5px] border-success/10 rounded-2xl object-cover" />
        </div>
      </div>
    </section>
  )
}

export default Hero;