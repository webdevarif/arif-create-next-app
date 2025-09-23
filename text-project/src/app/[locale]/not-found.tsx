import { useTranslations } from 'next-intl';
import { Link } from '@/app/[locale]/lib/navigation';

export default function NotFound() {
  const t = useTranslations('Common');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          {t('notFound')}
        </h2>
        <p className="text-gray-600 mb-8">
          {t('notFoundDescription')}
        </p>
        <Link 
          href="/"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          {t('goHome')}
        </Link>
      </div>
    </div>
  );
}