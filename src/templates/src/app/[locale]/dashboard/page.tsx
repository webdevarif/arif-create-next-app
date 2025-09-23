'use client';

import { useSession, signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/app/[locale]/lib/navigation';
import { useEffect } from 'react';
import LangSwitcher from '@/components/common/lang-switcher';
import ThemeChanger from '@/components/common/theme-changer';

export default function DashboardPage() {
  const t = useTranslations('Dashboard');
  const tHome = useTranslations('Home');
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/login');
    }
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                {t('title')}
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <LangSwitcher />
              <ThemeChanger />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {tHome('loggedIn', { username: session.user?.name || (session.user as any)?.username })}
              </span>
              <button
                onClick={handleSignOut}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200"
              >
                {tHome('logout')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 dark:border-gray-700 rounded-lg h-96 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {t('welcome')}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {t('description')}
              </p>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-md mx-auto">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {t('userInfo')}
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{t('name')}:</span>{' '}
                    <span className="text-gray-900 dark:text-white">{session.user?.name}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{t('username')}:</span>{' '}
                    <span className="text-gray-900 dark:text-white">{(session.user as any)?.username}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{t('email')}:</span>{' '}
                    <span className="text-gray-900 dark:text-white">{session.user?.email}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{t('role')}:</span>{' '}
                    <span className="text-gray-900 dark:text-white">{(session.user as any)?.role}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{t('plan')}:</span>{' '}
                    <span className="text-gray-900 dark:text-white">{(session.user as any)?.plan}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
