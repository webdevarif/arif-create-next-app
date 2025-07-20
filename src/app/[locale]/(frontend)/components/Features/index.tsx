import { Icons } from '@/components/icons';
import { Heading, Text } from '@/components/common/typography'
import { Button } from '@/components/ui/button';
import React from 'react'

const Features = () => {
  return (
    <section className='py-20'>
        <div className='container'>
            <Heading as='h2' size='4xl' className='text-center font-hind-siliguri font-bold text-success mb-[40px]'>আমাদের টপ ফিচারসমূহ</Heading>

            <div className='bg-success/10 rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0 p-6 xl:p-10'>
                <div className='grid__item p-6 pt-0 ps-0 sm:border-e-2 border-b-2 border-success/5'>
                    <div className='space-y-4'>
                        <div className='bg-destructive/10 text-destructive rounded-full min-w-[60px] w-[60px] h-[60px] flex items-center justify-center'>
                            <Icons.storePlus />
                        </div>
                        <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-success'>স্টোর ম্যানেজমেন্ট</Heading>
                        <Text className='text-gray-700'>আপনার একাধিক স্টোর সহজে পরিচালনা করুন এবং প্রতিটি স্টোরের অর্ডার, স্টক ও কাস্টমার ডেটা এক জায়গায় একত্রিত করুন।</Text>
                    </div>
                </div>
                <div className='grid__item p-6 lg:pt-0 ps-0 sm:ps-6 border-b-2 lg:border-e-2 border-success/5'>
                    <div className='space-y-4'>
                        <div className='bg-destructive/10 text-destructive rounded-full min-w-[60px] w-[60px] h-[60px] flex items-center justify-center'>
                            <Icons.alertCircle />
                        </div>
                        <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-success'>ফ্রড কাস্টমার চেক</Heading>
                        <Text className='text-gray-700'>এআই-চালিত টুল দিয়ে ফ্রড কাস্টমার চিহ্নিত করুন এবং অর্ডার ঝুঁকি কমিয়ে আপনার ব্যবসাকে নিরাপদ রাখুন।</Text>
                    </div>
                </div>
                <div className='grid__item p-6 lg:pt-0 ps-0 lg:ps-6 lg:pe-0 border-b-2 sm:border-e-2 lg:border-e-0 border-success/5'>
                    <div className='space-y-4'>
                        <div className='bg-destructive/10 text-destructive rounded-full min-w-[60px] w-[60px] h-[60px] flex items-center justify-center'>
                            <Icons.basketRemove />
                        </div>
                        <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-success'>স্টপ ডুপ্লিকেট অর্ডার</Heading>
                        <Text className='text-gray-700'>ডুপ্লিকেট অর্ডার স্বয়ংক্রিয়ভাবে চিহ্নিত ও বাতিল করুন, যা সময় ও খরচ বাঁচাতে সাহায্য করে।</Text>
                    </div>
                </div>
                <div className='grid__item p-6 lg:ps-0 lg:border-e-2 border-b-2 border-success/5'>
                    <div className='space-y-4'>
                        <div className='bg-destructive/10 text-destructive rounded-full min-w-[60px] w-[60px] h-[60px] flex items-center justify-center'>
                            <Icons.storePlus />
                        </div>
                        <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-success'>Ai Chat সাপোর্ট</Heading>
                        <Text className='text-gray-700'>কাস্টমার সাপোর্ট করতে এআই চ্যাট ব্যবহার করে আপনার কাস্টমারদের সমস্যা সমাধান করুন।</Text>
                    </div>
                </div>
                <div className='grid__item p-6 ps-0 sm:ps-6 border-b-2 sm:border-e-2 border-success/5'>
                    <div className='space-y-4'>
                        <div className='bg-destructive/10 text-destructive rounded-full min-w-[60px] w-[60px] h-[60px] flex items-center justify-center'>
                            <Icons.alertCircle />
                        </div>
                        <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-success'>OTP ভেরিফিকেশন</Heading>
                        <Text className='text-gray-700'>আপনার ব্যবসায় নিরাপত্তা বাড়ানোর জন্য আপনার কাস্টমারদের ফোন ভেরিফাই করে নিন।</Text>
                    </div>
                </div>
                <div className='grid__item p-6 ps-0 sm:ps-6 lg:pe-0 border-b-2 sm:border-e-0 border-success/5'>
                    <div className='space-y-4'>
                        <div className='bg-destructive/10 text-destructive rounded-full min-w-[60px] w-[60px] h-[60px] flex items-center justify-center'>
                            <Icons.basketRemove />
                        </div>
                        <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-success'>কুরিয়ার ম্যানেজমেন্ট</Heading>
                        <Text className='text-gray-700'>আপনার ব্যবসায় কুরিয়ার ( SteadFast & Pathao ) ম্যানেজ করুন এবং আপনার কুরিয়ারদের সমস্যা সমাধান করুন।</Text>
                    </div>
                </div>
                <div className='grid__item p-6 lg:pb-0 ps-0 sm:ps-6 lg:ps-0 border-b-2 lg:border-b-0 sm:border-e-2 border-success/5'>
                    <div className='space-y-4'>
                        <div className='bg-destructive/10 text-destructive rounded-full min-w-[60px] w-[60px] h-[60px] flex items-center justify-center'>
                            <Icons.facebook />
                        </div>
                        <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-success'>ফেইজবুক পিক্সেল</Heading>
                        <Text className='text-gray-700'>ফেইজবুক পিক্সেল ইনস্টল করে আপনার অর্ডার ডেটা বিশ্লেষণ করুন এবং মার্কেটিং ক্যাম্পেইনকে আরও কার্যকর করুন।</Text>
                    </div>
                </div>
                <div className='grid__item p-6 lg:pb-0 ps-0 sm:ps-6 border-b-2 sm:border-b-2 lg:border-b-0 sm:border-e-0 lg:border-e-2 border-success/5'>
                    <div className='space-y-4'>
                        <div className='bg-destructive/10 text-destructive rounded-full min-w-[60px] w-[60px] h-[60px] flex items-center justify-center'>
                            <Icons.userClose />
                        </div>
                        <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-success'>ব্লকলিস্ট ম্যানেজমেন্ট</Heading>
                        <Text className='text-gray-700'>অনুপযুক্ত কাস্টমারদের ব্লকলিস্টে যোগ করে আপনার ব্যবসায় নিরাপত্তা বাড়ান।</Text>
                    </div>
                </div>
                <div className='grid__item p-6 pb-0 ps-0 sm:ps-6 sm:border-e-2 lg:border-e-0 border-success/5'>
                    <div className='space-y-4'>
                        <div className='bg-destructive/10 text-destructive rounded-full min-w-[60px] w-[60px] h-[60px] flex items-center justify-center'>
                            <Icons.basketCheck />
                        </div>
                        <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-success'>ইনকমপ্লেটে অর্ডার</Heading>
                        <Text className='text-gray-700'>অসম্পূর্ণ অর্ডারগুলো স্বয়ংক্রিয়ভাবে চিহ্নিত করুন এবং গ্রাহকদের সাথে যোগাযোগ করে সমাধান করুন।</Text>
                    </div>
                </div>
            </div>
        </div>
    </section>
  )
}

export default Features;