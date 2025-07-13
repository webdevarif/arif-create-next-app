'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import Loading from '@/components/common/loading';
import Error from '@/components/common/error';
import Success from '@/components/common/success';
import AuthLayout from '@/components/layouts/AuthLayout';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations('Auth.verifyEmail');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get('token');
      
      if (!token) {
        setStatus('error');
        setError(t('error_no_token'));
        return;
      }

      try {
        const response = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token }),
        });

        const result = await response.json();

        if (result.success) {
          setStatus('success');
          setMessage(result.message || t('success_message'));
          toast.success(t('success_message'));
        } else {
          setStatus('error');
          setError(result.error || t('error_verification_failed'));
          toast.error(result.error || t('error_verification_failed'));
        }
      } catch (err) {
        setStatus('error');
        setError(t('error_general'));
        toast.error(t('error_general'));
      }
    };

    verifyEmail();
  }, [searchParams, t]);

  const handleLogin = () => {
    router.push('/login');
  };

  const handleHome = () => {
    router.push('/');
  };

  if (status === 'loading') {
    return (
      <AuthLayout 
        title={t('verifying')} 
        description={t('verifying_description')}
        className='max-w-lg mx-auto'
      >
        <Loading 
          title={t('verifying')}
          message={t('verifying_description')}
          variant="primary"
          size="sm"
          showCard={false}
        />
      </AuthLayout>
    );
  }

  if (status === 'error') {
    return (
      <AuthLayout 
        title={t('error_title')} 
        description={t('error_description')}
        className='max-w-lg mx-auto'
      >
        <div className="space-y-4">
          <Error 
            title={t('error_title')}
            message={error}
            variant="danger"
            size="sm"
            icon={<Icons.alertCircle className="text-destructive w-4 h-4" />}
            showRetry={false}
          />
          <div className="flex flex-col space-y-2">
            <Button onClick={handleLogin} variant="default" className="w-full">
              <Icons.user className="mr-2 h-4 w-4" />
              {t('go_to_login')}
            </Button>
            <Button onClick={handleHome} variant="outline" className="w-full">
              <Icons.home className="mr-2 h-4 w-4" />
              {t('home_button')}
            </Button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout 
      title={t('success_title')} 
      description={t('success_description')}
      className='max-w-lg mx-auto'
    >
      <div className="space-y-4">
        <Success 
          title={t('success_title')}
          message={message}
          variant="success"
          size="sm"
          icon={<Icons.check className="text-green-600 w-4 h-4" />}
        />
        <div className="flex flex-col space-y-2">
          <Button onClick={handleLogin} variant="default" className="w-full">
            <Icons.user className="mr-2 h-4 w-4" />
            {t('login_button')}
          </Button>
          <Button onClick={handleHome} variant="outline" className="w-full">
            <Icons.home className="mr-2 h-4 w-4" />
            {t('home_button')}
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
} 