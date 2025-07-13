'use client';
import RegisterForm from '@/components/auth/form-register';
import AuthLayout from '@/components/layouts/AuthLayout';
import { useTranslations } from 'next-intl';

export default function Register() {
  const t = useTranslations('Auth.register');

  return (
    <AuthLayout title={t('title')} description={t('description')} className='max-w-lg mx-auto'>
      <RegisterForm />
    </AuthLayout>
  );
}
