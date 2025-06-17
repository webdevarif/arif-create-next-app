'use client';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '../lib/navigation';

export default function LocaleSwitcher() {
  const t = useTranslations('LocaleSwitcher');
  const locale = useLocale();
  const otherLocale = locale === 'en' ? 'de' : 'en';
  const pathname = usePathname();

  return (
    <Link href={`${otherLocale}/${pathname === '/' ? '' : pathname}`}>
      {t('switchLocale', { locale: otherLocale })}
    </Link>
  );
}
