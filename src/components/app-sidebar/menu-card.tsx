'use client';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from '@/components/icons';
import { useAppSelector } from '@/store/hooks';
import { cn } from '@/app/[locale]/lib/utils';
import { useTranslations } from 'next-intl';
import { SkeletonCard } from '@/components/common/skeleton';
import { checkSubscriptionStatus, getSubscriptionStatusMessage } from '@/app/[locale]/lib/subscription-utils';
import { DASHBOARD_ROUTES } from '@/app/[locale]/lib/routes';

const MenuCard = () => {
  const { plan, planLimits, paymentStatus, endDate } = useAppSelector((state) => state.subscription);
  const t = useTranslations('SidebarCard');

  // WhatsApp support number - replace with your actual number
  const whatsappNumber = "8801857323271"; // Replace with actual number
  
  // Different WhatsApp messages for different actions
  const getWhatsAppMessage = (actionType: string) => {
    switch (actionType) {
      case 'whatsapp_renew':
        return encodeURIComponent("I want to renew my subscription plan");
      case 'whatsapp_support':
        return encodeURIComponent("I want to activate my account");
      default:
        return encodeURIComponent("I want to activate my account");
    }
  };

  const getWhatsAppUrl = (actionType: string) => {
    const message = getWhatsAppMessage(actionType);
    return `https://wa.me/${whatsappNumber}?text=${message}`;
  };

  // Use reusable subscription status functions
  const subscriptionData = { plan, planLimits, paymentStatus, endDate };
  const status = checkSubscriptionStatus(subscriptionData);
  const statusMessage = getSubscriptionStatusMessage(subscriptionData);

  // Show skeleton while loading
  if (statusMessage.type === 'loading') {
    return <SkeletonCard hasImage={false} textLines={3} hasButton={true} className="mx-auto mt-6 max-w-[230px] w-full" />;
  }

  // Show expired or inactive message
  if (statusMessage.type === 'expired' || statusMessage.type === 'inactive') {
    return (
      <Card className="mx-auto mt-6 max-w-[230px] w-full bg-[#205A52] border-none text-white">
        <CardContent>
          <div className='flex justify-center -mt-7 mb-3'>
            <div className='inline-flex bg-white items-center border-[6px] border-[#0c222c] rounded-full justify-center w-[56px] h-[56px] text-primary [&>svg]:w-[20px] [&>svg]:h-[20px]'>
              <Icons.alertCircle className='text-[#205A52]' />
            </div>
          </div>
          <div className='flex flex-col gap-2 text-center'>
            <h3 className='text-lg font-semibold'>
              {statusMessage.type === 'expired' ? t('expiredTitle') : t('pendingTitle')}
            </h3>
            <p className='text-sm text-white/50 font-light mb-4'>
              {statusMessage.type === 'expired' ? t('expiredMessage') : t('pendingMessage')}
            </p>
            <Button 
              variant={'default'} 
              className='w-full bg-white text-[#205A52] font-semibold hover:bg-white/85'
              onClick={() => {
                if (statusMessage.actionType === 'whatsapp_renew') {
                  window.open(getWhatsAppUrl('whatsapp_renew'), '_blank');
                } else if (statusMessage.actionType === 'whatsapp_support') {
                  window.open(getWhatsAppUrl('whatsapp_support'), '_blank');
                } else if (statusMessage.actionType === 'upgrade') {
                  window.location.href = DASHBOARD_ROUTES.SETTINGS.url as string;
                } else {
                  window.location.href = DASHBOARD_ROUTES.SETTINGS.url as string;
                }
              }}
            >
              {statusMessage.action || t('contactSupport')}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show upgrade message for paid active accounts, or contact support for highest plan
  const isHighestPlan = plan === 'ENTERPRISE';
  
  return (
    <Card className="mx-auto mt-6 max-w-[230px] w-full bg-[#205A52] border-none text-white">
      <CardContent>
        <div className='flex justify-center -mt-7 mb-3'>
          <div className='inline-flex bg-white items-center border-[6px] border-[#0c222c] rounded-full justify-center w-[56px] h-[56px] text-primary [&>svg]:w-[20px] [&>svg]:h-[20px]'>
            <Icons.crown className='text-[#205A52]' />
          </div>
        </div>
        <div className='flex flex-col gap-2 text-center'>
          <h3 className='text-lg font-semibold'>{t('planTitle', { plan })}</h3>
          <p className='text-sm text-white/50 font-light mb-4'>
            {isHighestPlan ? t('contactSupportMessage') : t('upgradeMessage')}
          </p>
          <Button 
            variant={'default'} 
            className='w-full bg-white text-[#205A52] font-semibold hover:bg-white/85'
            onClick={() => {
              if (isHighestPlan) {
                window.open(getWhatsAppUrl('whatsapp_support'), '_blank');
              } else {
                window.location.href = DASHBOARD_ROUTES.SETTINGS.url as string;
              }
            }}
          >
            {isHighestPlan ? t('contactSupport') : t('upgradeButton')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default MenuCard;