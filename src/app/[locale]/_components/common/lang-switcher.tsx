'use client';
import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/app/[locale]/lib/navigation';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { IconLanguage } from '@tabler/icons-react';
import { Skeleton } from '@/components/ui/skeleton';

const LangChanger = () => {
  const t = useTranslations('LocaleSwitcher');
  const locale = useLocale();
  const pathname = usePathname();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const languages = [
    { code: 'bn' as const, name: 'বাংলা' },
    { code: 'en' as const, name: 'English' }
  ];

  const currentLanguage = languages.find(lang => lang.code === locale) || languages[0];

  if (!mounted) {
    // Skeleton loader for dropdown
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-6 w-16" />
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <IconLanguage className="h-5 w-5" />
          <span>{currentLanguage.name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {languages.map((language) => (
          <DropdownMenuItem key={language.code} asChild>
            <Link 
              href={pathname}
              locale={language.code}
              className="flex items-center gap-2 w-full"
            >
              <span>{language.name}</span>
              {locale === language.code && (
                <span className="ml-auto text-xs text-muted-foreground">✓</span>
              )}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default LangChanger;