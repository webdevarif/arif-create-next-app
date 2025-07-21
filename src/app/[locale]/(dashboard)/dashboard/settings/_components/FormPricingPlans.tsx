"use client";
import React, { useState, useEffect } from 'react';
import { Heading, Text } from '@/components/common/typography';
import { Icons } from '@/components/icons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/app/[locale]/lib/utils';
import { useTranslations } from 'next-intl';
import { getPlans } from '@/app/[locale]/_components/data/plans';
import { useAppSelector } from '@/store/hooks';

const FormPricingPlans = () => {
    const t = useTranslations('Plans');
    const plans = getPlans(t);
    const [selectedPlan, setSelectedPlan] = useState(0);

    // Get subscription data from Redux
    const { plan } = useAppSelector((state) => state.subscription);

    // Sync selectedPlan with current plan from Redux
    useEffect(() => {
        const currentPlan = plan || 'FREE';
        const idx = plans.findIndex(planItem => planItem.handle === currentPlan);
        setSelectedPlan(idx === -1 ? 0 : idx);
    }, [plan, plans]);

    const handleContactUpgrade = (planName: string) => {
        const message = `Hi, I would like to upgrade to the ${planName} plan. Please help me with the process.`;
        const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+8801857323271';
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('TITLE')}</CardTitle>
                <CardDescription>
                    {t('DESCRIPTION')}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid lg:grid-cols-2 2xl:grid-cols-4 gap-6 mb-12">
                    {plans.map((planItem, index) => {
                        const isCurrent = selectedPlan === index;
                        const planHierarchy = ['FREE', 'BASIC', 'PRO', 'ENTERPRISE'];
                        const currentPlanIndex = planHierarchy.indexOf(plan || 'FREE');
                        const newPlanIndex = planHierarchy.indexOf(planItem.handle);
                        const isUpgrade = newPlanIndex > currentPlanIndex;
                        const isDowngrade = newPlanIndex < currentPlanIndex;
                        return (
                            <Card 
                                key={planItem.handle}
                                className={cn(
                                    "relative cursor-pointer transition-all duration-300 hover:scale-105 border-2",
                                    isCurrent 
                                        ? "border-success bg-success/5 shadow-lg shadow-success/20" 
                                        : "border-gray-200 hover:border-gray-300 bg-white"
                                )}
                            >
                                {planItem.popular && (
                                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                        <span className="bg-success text-white text-xs px-3 py-1 rounded-full font-medium">
                                            {planItem.popular}
                                        </span>
                                    </div>
                                )}
                                <CardContent className="p-6">
                                    <div className="text-center mb-6">
                                        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-success/10 flex items-center justify-center">
                                            <Icons.crown className="w-6 h-6 text-success" />
                                        </div>
                                        <Heading as='h3' size='xl' className='font-hind-siliguri font-bold text-gray-900 mb-2'>
                                            {planItem.name}
                                        </Heading>
                                        <Text as='p' size='sm' className='text-gray-600 mb-4'>
                                            {planItem.description}
                                        </Text>
                                        <div className="mb-4">
                                            <span className="text-3xl font-bold text-gray-900">{planItem.currency}{planItem.price}</span>
                                            <span className="text-gray-500 text-sm">/{planItem.billing_cycle}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        {planItem.features.map((feature, featureIndex) => (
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

                                    {isCurrent ? (
                                        <Button 
                                            className="w-full rounded-full transition-all duration-300" 
                                            variant="outline" 
                                            disabled
                                        >
                                            {t('SELECTED_PLAN')}
                                        </Button>
                                    ) : (
                                        <Button
                                            className="w-full rounded-full transition-all duration-300"
                                            variant={"success"}
                                            onClick={() => handleContactUpgrade(planItem.name)}
                                        >
                                            <Icons.calling className="w-4 h-4 mr-2" />
                                            Contact for Upgrade
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}

export default FormPricingPlans;