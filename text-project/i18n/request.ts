import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

// Can be imported from a shared config
const locales = ['en', 'bn'];

export default getRequestConfig(async ({ requestLocale }) => {
  // Validate that the incoming `requestLocale` parameter is valid
  if (!requestLocale || !locales.includes(requestLocale as any)) notFound();

  return {
    locale: requestLocale,
    messages: (await import(`../messages/${requestLocale}.json`)).default
  };
});