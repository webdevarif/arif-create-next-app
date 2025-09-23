'use client';

import { useRouter, usePathname } from '@/app/[locale]/lib/navigation';
import { useLocale } from 'next-intl';

export function LangSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();

  const switchLanguage = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale as 'en' | 'bn' });
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={() => switchLanguage('en')}
        className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
          locale === 'en' 
            ? 'bg-primary text-primary-foreground' 
            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
        }`}
      >
        English
      </button>
      <button
        onClick={() => switchLanguage('bn')}
        className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
          locale === 'bn' 
            ? 'bg-primary text-primary-foreground' 
            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}