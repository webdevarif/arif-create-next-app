import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { redirect } from '@/app/[locale]/lib/navigation';
import { DEFAULT_LOGIN_REDIRECT } from '@/app/[locale]/lib/routes';
import LangSwitcher from '@/components/common/lang-switcher';
import ThemeChanger from '@/components/common/theme-changer';

export default function HomePage() {
  const t = useTranslations('Home');
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (session) {
    redirect(DEFAULT_LOGIN_REDIRECT);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header with language switcher and theme changer */}
      <div className="absolute top-4 right-4 flex items-center space-x-4">
        <LangSwitcher />
        <ThemeChanger />
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            {t('title')}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            {t('description')}
          </p>
          <div className="space-x-4">
            <a
              href="/login"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
            >
              {t('login')}
            </a>
            <a
              href="/register"
              className="inline-block bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
            >
              {t('register')}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
