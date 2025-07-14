import { Heading, Text } from '@/components/common/typography'
import { Icons } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Link } from '@/app/[locale]/lib/navigation'
import React from 'react';

import BGIMAGE2 from './02.jpg';
import BGIMAGE1 from './01.jpg';
import Image from 'next/image';
import { REGISTER } from '@/app/[locale]/lib/routes';

const AboutUs = () => {
  return (
    <section className="py-20">
        <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-[7fr_5fr] xl:grid-cols-2 gap-x-[15px] gap-y-[25px] lg:gap-x-[30px] xl:gap-x-[50px] xl:gap-y-[35px]">
                <div className="col-span-1 order-2 lg:order-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-[15px] xl:gap-[20px]">
                        <div className="grid__item">
                            <Image src={BGIMAGE1} alt="About Us" className='w-full h-auto object-cover rounded-lg' />
                        </div>
                        <div className="grid__item space-y-[15px] xl:space-y-[20px]">
                            <div className="grid grid-cols-2 gap-[15px] xl:gap-[20px]">
                                <div className="grid__item flex flex-col justify-center aspect-square bg-destructive text-destructive-foreground p-4 rounded-lg">
                                    <Heading as='h3' size='4xl' className='font-hind-siliguri font-bold text-inherit'>1.2K+</Heading>
                                    <Text as='p' size='sm' className='font-hind-siliguri font-normal text-inherit'>নিপুন ব্যবসা ব্যবহারকারী সংখ্যা</Text>
                                </div>
                                <div className="grid__item flex flex-col justify-center aspect-square bg-success text-success-foreground p-4 rounded-lg">
                                    <Heading as='h3' size='4xl' className='font-hind-siliguri font-bold text-inherit'>34K+</Heading>
                                    <Text as='p' size='sm' className='font-hind-siliguri font-normal text-inherit'>ইনকমপ্লিট অর্ডার সমাধান</Text>
                                </div>
                            </div>
                            
                            <Image src={BGIMAGE2} alt="About Us" className='w-full h-auto object-cover rounded-lg' />
                        </div>
                    </div>
                </div>
                <div className="col-span-1 order-1 lg:order-2 space-y-4">
                    <div>
                        <span className="border border-success/15 bg-success/10 text-success text-sm font-medium uppercase px-4 py-2 rounded-full inline-flex items-center gap-x-2 py-[10px] font-normal mb-3">✦&nbsp;&nbsp; আমাদের পরিচয় &nbsp;&nbsp;✦</span>
                    </div>
                    <Heading as='h2' size='3xl' className='font-hind-siliguri font-bold text-success'>সৃজনশীল কৌশল দিয়ে সম্ভাবনা উন্মোচন</Heading>
                    <Text className='text-gray-700'>কল্পনা করুন, আপনি প্রতিদিন ১০০টি পার্সেল পাঠাচ্ছেন, আর তার মধ্যে ২৫-৩৫টি রিটার্ন হয়ে যাচ্ছে। এই রিটার্নগুলো আপনার ব্যবসায় কতটা ক্ষতি করছে, তা বুঝতে <strong className="text-destructive">নিপুন ব্যবসা</strong> আপনাকে সাহায্য করবে। </Text>
                    <ul className="text-gray-600 mb-6 list-none space-y-2">
                        <li className='flex items-center gap-x-2'><Icons.checkCircle className='w-5 h-5 text-success' />
                            <span>ডেলিভারি চার্জ: 1000 টাকা</span>
                        </li>
                        <li className='flex items-center gap-x-2'><Icons.checkCircle className='w-5 h-5 text-success' />
                            <span>প্যাকেজিং খরচ: 500-1000 টাকা</span>
                        </li>
                        <li className='flex items-center gap-x-2'><Icons.checkCircle className='w-5 h-5 text-success' />
                            <span>বিজ্ঞাপন ব্যয় বাবদ: 6500-7000 টাকা</span>
                        </li>
                    </ul>
                    <Text className="text-lg text-gray-600 mb-6">ফলস্বরূপ, রিটার্নের কারণে প্রতিদিন প্রায় 10,000 টাকা এবং মাসে ৩ লক্ষ টাকার ক্ষতি হতে পারে! <strong className="text-destructive">নিপুন ব্যবসা</strong> এর ফ্রি টুল দিয়ে আপনি অর্ডার পরিচালনা, কাস্টমার ট্র্যাকিং, এবং এআই-চালিত ঝুঁকি বিশ্লেষণের মাধ্যমে এই ক্ষতি কমাতে পারবেন।</Text>
                    <Text className="text-lg text-gray-600 mb-6">আমাদের সফটওয়্যার স্টিডফাস্ট ও পাঠাও-এর সাথে ইন্টিগ্রেশন, স্টোর ম্যানেজমেন্ট, এবং ফ্রড চেক ফিচার সরবরাহ করে, যা আপনার ব্যবসাকে দক্ষ এবং লাভজনক করে তুলবে।</Text>
                    <Button variant='success' className='rounded-full py-3 h-auto px-6 min-w-[160px]' asChild>
                        <Link href={REGISTER} className=''>ফ্রি শুরু করুন</Link>
                    </Button>
                </div>
            </div>
        </div>
    </section>
  )
}

export default AboutUs