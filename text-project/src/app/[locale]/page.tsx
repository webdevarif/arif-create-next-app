import { useTranslations } from 'next-intl';
import { LangSwitcher } from '@/components/LangSwitcher';
import { FadeIn, Scale, Stagger, ScrollReveal } from '@/components';

export default function HomePage() {
  const t = useTranslations('Home');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header with language switcher */}
      <header className="p-4 flex justify-end">
        <LangSwitcher />
      </header>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center min-h-screen py-20 px-4">
        <FadeIn direction="up" delay={0.2}>
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            {t('title')}
          </h1>
        </FadeIn>
        
        <FadeIn direction="up" delay={0.4}>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl text-center">
            {t('description')}
          </p>
        </FadeIn>

        <Scale delay={0.6}>
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <code className="text-lg font-mono text-gray-800">
              Get started by editing src/app/[locale]/page.tsx
            </code>
          </div>
        </Scale>
      </section>
    </div>
  );
}