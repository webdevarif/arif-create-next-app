'use client';
import LoginForm from '@/components/auth/form-login';
import AuthLayout from '@/components/layouts/AuthLayout';
import { useTranslations } from 'next-intl';

export default function Login() {
  const t = useTranslations('Auth.login');

  return (
    <AuthLayout title={t('title')} description={t('description')} className='max-w-lg mx-auto'>
      <LoginForm />
    </AuthLayout>
  );
}
