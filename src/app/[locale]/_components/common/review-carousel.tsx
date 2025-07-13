'use client';

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Image from "next/image";
import Autoplay from "embla-carousel-autoplay";

const testimonials = [
    {
      quote:
        "এই সফটওয়্যার আমার ব্যবসাকে রক্ষা করেছে! রিটার্ন রেট কমে গেছে এবং এআই ইনসাইটস আমাকে স্মার্ট সিদ্ধান্ত নিতে সাহায্য করছে।",
      name: "রহিমুল ইসলাম",
      role: "মালিক, রহিম ট্রেডিং",
      avatar: "/images/avatar-rahim.jpg",
    },
    {
      quote:
        "স্টিডফাস্ট ও পাঠাও-এর সাথে ইন্টিগ্রেশন অসাধারণ! আমার অর্ডার পরিচালনা এখন অনেক সহজ এবং দক্ষ।",
      name: "শাহিনা আক্তার",
      role: "ফাউন্ডার, শাহিনা ই-কমার্স",
      avatar: "/images/avatar-shahina.jpg",
    },
    {
      quote:
        "মাসে ৩ লক্ষ টাকার ক্ষতি কমেছে! এই টুলের ফ্রড চেক ও স্টোর ম্যানেজমেন্ট অপরিহার্য।",
      name: "করিম হোসেন",
      role: "সিইও, করিম এন্টারপ্রাইজ",
      avatar: "/images/avatar-karim.jpg",
    },
    {
      quote:
        "ফ্রি প্লান থেকে শুরু করে আমার ব্যবসা বড় হয়েছে। কাস্টমার ট্র্যাকিং আমাকে গ্রাহকদের বুঝতে সাহায্য করে।",
      name: "নাসরিন সুলতানা",
      role: "ম্যানেজার, নাসরিন শপ",
      avatar: "/images/avatar-nasrin.jpg",
    },
    {
      quote:
        "প্রো প্লানের এআই ঝুঁকি বিশ্লেষণ আমার ব্যবসাকে নিরাপদ করেছে। সমর্থন দলটিও দ্রুত সাহায্য করে।",
      name: "আব্দুল আজিজ",
      role: "অপারেশন হেড, আজিজ ট্রেড",
      avatar: "/images/avatar-abdul.jpg",
    },
    {
      quote:
        "এই সফটওয়্যার আমার ই-কমার্সকে পরবর্তী স্তরে নিয়ে গেছে। ডুপ্লিকেট অর্ডার বন্ধ করে আমি অনেক সময় বাঁচাচ্ছি।",
      name: "মাহফুজা খাতুন",
      role: "ফাউন্ডার, মাহফুজা বুটিক",
      avatar: "/images/avatar-mahfuza.jpg",
    },
    {
      quote:
        "এন্টারপ্রাইজ প্লানে সীমাহীন সুবিধা! ২৪/৭ সমর্থন আমার বড় ব্যবসাকে চালাতে সাহায্য করে।",
      name: "জাহিদ হাসান",
      role: "ডিরেক্টর, জাহিদ কমার্স",
      avatar: "/images/avatar-jahid.jpg",
    },
    {
      quote:
        "এই টুলের সাহায্যে আমি রিটার্ন কমিয়ে লাভ বাড়িয়েছি। বাংলাদেশে এটি অপরিহার্য! ",
      name: "ফারজানা ইসলাম",
      role: "মালিক, ফারজানা কালেকশন",
      avatar: "/images/avatar-farzana.jpg",
    },
    {
      quote:
        "ব্লকলিস্ট ম্যানেজমেন্ট আমাকে সমস্যামূলক কাস্টমারদের থেকে বাঁচিয়েছে। সর্বোত্তম সফটওয়্যার! ",
      name: "রাকিবুল হাসান",
      role: "ম্যানেজার, রাকিব ইন্টারন্যাশনাল",
      avatar: "/images/avatar-rakib.jpg",
    },
    {
      quote:
        "আজ, ১২ জুলাই ২০২৫, দুপুর ৩:৪০টায় শুরু করে আমি ইতিমধ্যে ফল পেয়েছি। এটি একটি গেম চেঞ্জার! ",
      name: "সাবিহা চৌধুরী",
      role: "ফাউন্ডার, সাবিহা শপ",
      avatar: "/images/avatar-sabiha.jpg",
    },
  ]

const CARD_HEIGHT = "h-56"; // ~224px, adjust as needed for your design

const ReviewCarousel = () => {
  const plugin = React.useRef(
    Autoplay({ delay: 4000, stopOnInteraction: false })
  );

  return (
        <div className="w-full flex justify-center items-center py-8">
      <Carousel className="w-full max-w-lg [&>.overflow-hidden]:overflow-visible" plugins={[plugin.current]}>
        <CarouselContent>
          {testimonials.map((testimonial, idx) => (
            <CarouselItem key={idx} className="basis-[80%]">
              <Card className={`bg-success border border-background/10 text-success-foreground rounded-2xl ${CARD_HEIGHT} flex`}>
                <CardContent className="p-6 flex flex-col gap-6 justify-center h-full">
                  <p className="text-base font-medium leading-relaxed">
                    {testimonial.quote}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="w-[40px] h-[40px] bg-background/10 inline-flex items-center justify-center rounded-full overflow-hidden border-2 border-background/10">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-sm">
                        {testimonial.name}
                      </div>
                      <div className="text-xs text-neutral-400">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        {/* Remove CarouselPrevious and CarouselNext */}
      </Carousel>
    </div>
  );
};

export default ReviewCarousel;