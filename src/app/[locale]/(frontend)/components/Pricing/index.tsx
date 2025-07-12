"use client";
import React, { useState } from 'react';
import { Heading, Text } from '@/components/common/typography';
import { Icons } from '@/components/icons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const Pricing = () => {
    const [selectedPlan, setSelectedPlan] = useState(1); // Default to Basic plan

    const pricing = [
        {
            id: 0,
            title: 'ফ্রী প্লান',
            price_symbol: '৳',
            price: '500',
            price_unit: 'মাসিক',
            description: 'মৌলিক ই-কমার্স সমাধান',
            badge: null,
            features: [
                { title: '1টি স্টোর পরিচালনা', is_available: true },
                { title: '50টি অর্ডার/মাস', is_available: true },
                { title: '100 কাস্টমার ট্র্যাকিং', is_available: true },
                { title: 'স্টিডফাস্ট ও পাঠাও সংযোগ', is_available: true },
                { title: 'এআই-চালিত সামারি', is_available: false },
                { title: 'ফ্রড চেক ফিচার', is_available: false },
                { title: 'ব্ল্যাকলিস্ট ম্যানেজমেন্ট', is_available: false },
            ],
        },
        {
            id: 1,
            title: 'বেসিক প্লান',
            price_symbol: '৳',
            price: '1,500',
            price_unit: 'মাসিক',
            description: 'উন্নত পরিচালনা সমাধান',
            badge: null,
            features: [
                { title: '3টি স্টোর পরিচালনা', is_available: true },
                { title: '500 অর্ডার/মাস', is_available: true },
                { title: '1,000 কাস্টমার ট্র্যাকিং', is_available: true },
                { title: 'স্টিডফাস্ট ও পাঠাও সংযোগ', is_available: true },
                { title: 'এআই-চালিত সামারি', is_available: true },
                { title: 'ফ্রড চেক ফিচার', is_available: true },
                { title: 'ব্ল্যাকলিস্ট ম্যানেজমেন্ট', is_available: false },
            ],
        },
        {
            id: 2,
            title: 'প্রো প্লান',
            price_symbol: '৳',
            price: '5,000',
            price_unit: 'মাসিক',
            description: 'পূর্ণাঙ্গ ব্যবসায়িক সমাধান',
            badge: 'সর্বাধিক জনপ্রিয়',
            features: [
                { title: '10টি স্টোর পরিচালনা', is_available: true },
                { title: '5,000 অর্ডার/মাস', is_available: true },
                { title: '10,000 কাস্টমার ট্র্যাকিং', is_available: true },
                { title: 'স্টিডফাস্ট ও পাঠাও সংযোগ', is_available: true },
                { title: 'এআই-চালিত সামারি', is_available: true },
                { title: 'ফ্রড চেক ফিচার', is_available: true },
                { title: 'ব্ল্যাকলিস্ট ম্যানেজমেন্ট', is_available: true },
            ],
        },
        {
            id: 3,
            title: 'এন্টারপ্রাইজ প্লান',
            price_symbol: '৳',
            price: '10,000',
            price_unit: 'মাসিক',
            description: 'কাস্টমাইজড এন্টারপ্রাইজ সমাধান',
            badge: null,
            features: [
                { title: 'সীমাহীন স্টোর পরিচালনা', is_available: true },
                { title: 'সীমাহীন অর্ডার/মাস', is_available: true },
                { title: 'সীমাহীন কাস্টমার ট্র্যাকিং', is_available: true },
                { title: 'সব কুরিয়ার সংযোগ', is_available: true },
                { title: 'এআই ইনসাইটস', is_available: true },
                { title: 'উন্নত ফ্রড চেক', is_available: true },
                { title: '24/7 প্রিমিয়াম সমর্থন', is_available: true },
            ],
        },
    ];

    const selectedPlanData = pricing[selectedPlan];

    return (
        <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
            <div className="container">
                <div className="text-center mb-16">
                    <Heading as='h2' size='3xl' className='font-hind-siliguri font-bold text-gray-900 mb-4'>
                        মেম্বারশিপ প্লান
                    </Heading>
                    <Text as='p' size='lg' className='text-gray-600 max-w-2xl mx-auto'>
                        আপনার ব্যবসার জন্য উপযুক্ত প্লান নির্বাচন করুন এবং আপনার ই-কমার্স ব্যবসাকে পরবর্তী স্তরে নিয়ে যান
                    </Text>
                </div>

                <div className="max-w-7xl mx-auto grid lg:grid-cols-4 md:grid-cols-2 gap-6 mb-12">
                    {pricing.map((plan, index) => (
                        <Card 
                            key={plan.id}
                            className={cn(
                                "relative cursor-pointer transition-all duration-300 hover:scale-105 border-2",
                                selectedPlan === index 
                                    ? "border-success bg-success/5 shadow-lg shadow-success/20" 
                                    : "border-gray-200 hover:border-gray-300 bg-white"
                            )}
                            onClick={() => setSelectedPlan(index)}
                        >
                            {plan.badge && (
                                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                    <span className="bg-success text-white text-xs px-3 py-1 rounded-full font-medium">
                                        {plan.badge}
                                    </span>
                                </div>
                            )}
                            
                            <CardContent className="p-6">
                                <div className="text-center mb-6">
                                    <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-success/10 flex items-center justify-center">
                                        <Icons.crown className="w-6 h-6 text-success" />
                                    </div>
                                    <Heading as='h3' size='xl' className='font-hind-siliguri font-bold text-gray-900 mb-2'>
                                        {plan.title}
                                    </Heading>
                                    <Text as='p' size='sm' className='text-gray-600 mb-4'>
                                        {plan.description}
                                    </Text>
                                    <div className="mb-4">
                                        <span className="text-3xl font-bold text-gray-900">{plan.price_symbol}{plan.price}</span>
                                        <span className="text-gray-500 text-sm">/{plan.price_unit}</span>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-6">
                                    {plan.features.map((feature, featureIndex) => (
                                        <div key={featureIndex} className="flex items-center gap-3">
                                            {feature.is_available ? (
                                                <Icons.checkCircle className="w-5 h-5 text-success flex-shrink-0" />
                                            ) : (
                                                <Icons.close className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                            )}
                                            <Text 
                                                as='span' 
                                                size='sm' 
                                                className={cn(
                                                    "font-medium",
                                                    feature.is_available ? "text-gray-700" : "text-gray-400 line-through"
                                                )}
                                            >
                                                {feature.title}
                                            </Text>
                                        </div>
                                    ))}
                                </div>

                                <Button 
                                    className={cn(
                                        "w-full rounded-full transition-all duration-300",
                                        selectedPlan === index 
                                            ? "bg-success hover:bg-success/90 text-white" 
                                            : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                    )}
                                    variant={selectedPlan === index ? "default" : "ghost"}
                                >
                                    {selectedPlan === index ? 'নির্বাচিত প্লান' : 'প্লান চয়ন করুন'}
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Selected Plan Details */}
                <div className="max-w-4xl mx-auto">
                    <Card className="bg-gradient-to-r from-success/5 to-blue-50 border-2 border-success/20">
                        <CardHeader className="text-center pb-6">
                            <div className="flex items-center justify-center gap-3 mb-4">
                                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                                    <Icons.crown className="w-8 h-8 text-success" />
                                </div>
                                <div>
                                    <Heading as='h3' size='2xl' className='font-hind-siliguri font-bold text-gray-900'>
                                        {selectedPlanData.title}
                                    </Heading>
                                    <Text as='p' size='lg' className='text-gray-600'>
                                        {selectedPlanData.description}
                                    </Text>
                                </div>
                            </div>
                            <div className="text-center">
                                <span className="text-4xl font-bold text-gray-900">{selectedPlanData.price_symbol}{selectedPlanData.price}</span>
                                <span className="text-gray-500 text-lg">/{selectedPlanData.price_unit}</span>
                            </div>
                        </CardHeader>
                        
                        <CardContent className="px-8 pb-8">
                            <div className="grid md:grid-cols-2 gap-8">
                                <div>
                                    <Heading as='h4' size='lg' className='font-hind-siliguri font-semibold text-gray-900 mb-4'>
                                        প্লানের বৈশিষ্ট্যসমূহ
                                    </Heading>
                                    <div className="space-y-3">
                                        {selectedPlanData.features.map((feature, index) => (
                                            <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-white/50">
                                                {feature.is_available ? (
                                                    <Icons.checkCircle className="w-5 h-5 text-success flex-shrink-0" />
                                                ) : (
                                                    <Icons.close className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                                )}
                                                <Text 
                                                    as='span' 
                                                    size='base' 
                                                    className={cn(
                                                        "font-medium",
                                                        feature.is_available ? "text-gray-700" : "text-gray-400 line-through"
                                                    )}
                                                >
                                                    {feature.title}
                                                </Text>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="space-y-4">
                                    <Heading as='h4' size='lg' className='font-hind-siliguri font-semibold text-gray-900'>
                                        কেন এই প্লান?
                                    </Heading>
                                    <div className="space-y-3">
                                        <div className="flex items-start gap-3">
                                            <Icons.trendingUp className="w-5 h-5 text-success mt-1 flex-shrink-0" />
                                            <Text as='p' size='sm' className='text-gray-600'>
                                                আপনার ব্যবসার বৃদ্ধির জন্য উপযুক্ত ফিচারসমূহ
                                            </Text>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <Icons.shield className="w-5 h-5 text-success mt-1 flex-shrink-0" />
                                            <Text as='p' size='sm' className='text-gray-600'>
                                                নিরাপদ ও নির্ভরযোগ্য প্ল্যাটফর্ম
                                            </Text>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <Icons.calling className="w-5 h-5 text-success mt-1 flex-shrink-0" />
                                            <Text as='p' size='sm' className='text-gray-600'>
                                                ২৪/৭ কাস্টমার সাপোর্ট
                                            </Text>
                                        </div>
                                    </div>
                                    
                                    <Button 
                                        size="lg" 
                                        className="w-full bg-success hover:bg-success/90 text-white rounded-full mt-6"
                                    >
                                        এখনই শুরু করুন
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    );
};

export default Pricing;