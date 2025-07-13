"use client";
import React, { useState, useEffect } from 'react';
import { Heading, Text } from '@/components/common/typography';
import { Icons } from '@/components/icons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { getPlans } from '@/app/[locale]/_components/data/plans';
import { useSession } from 'next-auth/react';
import { changePlanAction } from '@/actions/authActions';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const FormPricingPlans = () => {
    const { data: session, update } = useSession();
    const t = useTranslations('Plans');
    const plans = getPlans(t);
    const [isPending, setIsPending] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(0);

    // Sync selectedPlan with session user plan
    useEffect(() => {
        const currentPlan = session?.user?.plan || 'FREE';
        const idx = plans.findIndex(plan => plan.handle === currentPlan);
        setSelectedPlan(idx === -1 ? 0 : idx);
    }, [session, plans]);

    const handlePlanChange = async (planHandle: string, index: number) => {
        if (plans[selectedPlan].handle === planHandle) return;
        setIsPending(true);
        try {
            const result = await changePlanAction({ plan: planHandle as 'FREE' | 'BASIC' | 'PRO' | 'ENTERPRISE' });
            if (result.success) {
                toast.success('Plan changed successfully!');
                await update();
                // The useEffect above will update selectedPlan after session updates
                window.location.reload();
            } else {
                toast.error(result.error || 'Failed to change plan');
            }
        } catch (error) {
            toast.error('An error occurred while changing plan');
        } finally {
            setIsPending(false);
        }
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
                <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6 mb-12">
                    {plans.map((plan, index) => (
                        <Card 
                            key={plan.handle}
                            className={cn(
                                "relative cursor-pointer transition-all duration-300 hover:scale-105 border-2",
                                selectedPlan === index 
                                    ? "border-success bg-success/5 shadow-lg shadow-success/20" 
                                    : "border-gray-200 hover:border-gray-300 bg-white"
                            )}
                            onClick={() => setSelectedPlan(index)}
                        >
                            {plan.popular && (
                                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                    <span className="bg-success text-white text-xs px-3 py-1 rounded-full font-medium">
                                        {plan.popular}
                                    </span>
                                </div>
                            )}
                            <CardContent className="p-6">
                                <div className="text-center mb-6">
                                    <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-success/10 flex items-center justify-center">
                                        <Icons.crown className="w-6 h-6 text-success" />
                                    </div>
                                    <Heading as='h3' size='xl' className='font-hind-siliguri font-bold text-gray-900 mb-2'>
                                        {plan.name}
                                    </Heading>
                                    <Text as='p' size='sm' className='text-gray-600 mb-4'>
                                        {plan.description}
                                    </Text>
                                    <div className="mb-4">
                                        <span className="text-3xl font-bold text-gray-900">{plan.currency}{plan.price}</span>
                                        <span className="text-gray-500 text-sm">/{plan.billing_cycle}</span>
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
                                            ? "" 
                                            : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                    )}
                                    variant={selectedPlan === index ? "success" : "ghost"}
                                    disabled={selectedPlan === index || isPending}
                                    onClick={() => handlePlanChange(plan.handle, index)}
                                >
                                    {isPending && selectedPlan !== index && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {selectedPlan === index ? t('SELECTED_PLAN') : t('SELECT_PLAN')}
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

export default FormPricingPlans;