"use client";
import React, { useState, useEffect } from 'react';
import { Heading, Text } from '@/components/common/typography';
import { Icons } from '@/components/icons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/app/[locale]/lib/utils';
import { useTranslations } from 'next-intl';
import { getPlans } from '@/app/[locale]/_components/data/plans';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { changePlan, requestPlanChange, fetchLatestPlanRequest, cancelPlanRequest } from '@/store/subscriptionSlice';
import { useLocale } from 'next-intl';

const FormPricingPlans = () => {
    const dispatch = useAppDispatch();
    const t = useTranslations('Plans');
    const plans = getPlans(t);
    const [selectedPlan, setSelectedPlan] = useState(0);
    const [showReason, setShowReason] = useState<number | false>(false);
    const [reason, setReason] = useState('');

    // Get subscription data from Redux
    const { plan, paymentStatus, endDate, loading, error, planRequest, planRequestLoading, planRequestError } = useAppSelector((state) => state.subscription);

    // Sync selectedPlan with current plan from Redux
    useEffect(() => {
        const currentPlan = plan || 'FREE';
        const idx = plans.findIndex(planItem => planItem.handle === currentPlan);
        setSelectedPlan(idx === -1 ? 0 : idx);
    }, [plan, plans]);

    // Fetch latest plan request on mount
    useEffect(() => {
        dispatch(fetchLatestPlanRequest());
    }, [dispatch]);

    // Show error if exists
    useEffect(() => {
        if (error) {
            toast.error(error);
        }
        if (planRequestError) {
            toast.error(planRequestError);
        }
    }, [error, planRequestError]);

    // Show success toast on request
    useEffect(() => {
        if (planRequest && planRequest.status === 'pending') {
            toast.success(t('PLAN_REQUEST_PENDING'));
        } else if (planRequest && planRequest.status === 'approved') {
            toast.success(t('PLAN_REQUEST_APPROVED'));
        } else if (planRequest && planRequest.status === 'rejected') {
            toast.error(t('PLAN_REQUEST_REJECTED'));
        }
    }, [planRequest, t]);

    const locale = useLocale();
    const [localCancelLoading, setLocalCancelLoading] = useState(false);
    const handleRequestPlanChange = async (planHandle: string, index: number, requestType: 'upgrade' | 'downgrade') => {
        // Get the current language from the locale
        const language = locale === 'bn' ? 'bn' : 'en';
        if (plans[selectedPlan].handle === planHandle) return;
        await dispatch(requestPlanChange({ requestedPlan: planHandle, requestType, reason, language })).unwrap();
        setShowReason(false);
        setReason('');
        setSelectedPlan(index); // For UI feedback
        dispatch(fetchLatestPlanRequest());
    };

    const handleCancelRequest = async () => {
        if (!planRequest) return;
        setLocalCancelLoading(true);
        try {
            await dispatch(cancelPlanRequest(planRequest.id)).unwrap();
            toast.success(t('PLAN_REQUEST_CANCELLED'));
            dispatch(fetchLatestPlanRequest());
        } catch (err: any) {
            toast.error(err?.message || t('PLAN_REQUEST_CANCEL_ERROR'));
        } finally {
            setLocalCancelLoading(false);
        }
    };

    // Determine if a request is pending
    const isRequestPending = planRequest && planRequest.status === 'pending';
    const requestedPlan = planRequest?.requested_plan;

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
                    {plans.map((planItem, index) => {
                        const isCurrent = selectedPlan === index;
                        const planHierarchy = ['FREE', 'BASIC', 'PRO', 'ENTERPRISE'];
                        const currentPlanIndex = planHierarchy.indexOf(plan || 'FREE');
                        const newPlanIndex = planHierarchy.indexOf(planItem.handle);
                        const isUpgrade = newPlanIndex > currentPlanIndex;
                        const isDowngrade = newPlanIndex < currentPlanIndex;
                        const isRequestingThis = isRequestPending && requestedPlan === planItem.handle;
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
                                            variant="success" 
                                            disabled
                                        >
                                            {t('SELECTED_PLAN')}
                                        </Button>
                                    ) : (
                                        <>
                                            <Button
                                                className="w-full rounded-full transition-all duration-300"
                                                variant={isUpgrade ? "success" : "ghost"}
                                                disabled={!!isRequestPending || !!planRequestLoading || !!isRequestingThis}
                                                onClick={() => setShowReason(showReason === index ? false : index)}
                                            >
                                                {planRequestLoading && isRequestingThis && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                {isRequestPending && isRequestingThis
                                                    ? t('PLAN_REQUEST_PENDING')
                                                    : isUpgrade
                                                        ? t('REQUEST_UPGRADE')
                                                        : t('REQUEST_DOWNGRADE')
                                                }
                                            </Button>
                                            {showReason === index && (
                                                <div className="mt-4">
                                                    <textarea
                                                        className="w-full border rounded p-2 text-sm"
                                                        placeholder={t('REQUEST_REASON_PLACEHOLDER')}
                                                        value={reason}
                                                        onChange={e => setReason(e.target.value)}
                                                        rows={2}
                                                    />
                                                    <Button
                                                        className="mt-2 w-full"
                                                        variant={isUpgrade ? "success" : "ghost"}
                                                        disabled={!!planRequestLoading}
                                                        onClick={() => handleRequestPlanChange(planItem.handle, index, isUpgrade ? 'upgrade' : 'downgrade')}
                                                    >
                                                        {planRequestLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                                        {isUpgrade ? t('CONFIRM_UPGRADE') : t('CONFIRM_DOWNGRADE')}
                                                    </Button>
                                                </div>
                                            )}
                                        </>
                                    )}

                                    {/* Show request status for this plan */}
                                    {isRequestingThis && planRequest && (
                                        <div className="mt-2 text-center">
                                            {planRequest.status === 'pending' && <span className="text-yellow-600 text-xs font-medium">{t('PLAN_REQUEST_PENDING')}</span>}
                                            {planRequest.status === 'approved' && <span className="text-success text-xs font-medium">{t('PLAN_REQUEST_APPROVED')}</span>}
                                            {planRequest.status === 'rejected' && <span className="text-destructive text-xs font-medium">{t('PLAN_REQUEST_REJECTED')}</span>}
                                            {planRequest.admin_notes && <div className="text-xs text-gray-500 mt-1">{planRequest.admin_notes}</div>}
                                            {isRequestingThis && planRequest && planRequest.status === 'pending' && (
                                                <Button
                                                    className="mt-2 w-full"
                                                    variant="destructive"
                                                    disabled={planRequestLoading || localCancelLoading}
                                                    onClick={handleCancelRequest}
                                                >
                                                    {(planRequestLoading || localCancelLoading) ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                                    {t('CANCEL_REQUEST')}
                                                </Button>
                                            )}
                                        </div>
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