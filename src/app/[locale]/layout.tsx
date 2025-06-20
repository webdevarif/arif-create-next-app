import { NextIntlClientProvider, useMessages } from 'next-intl'
import { SWRProvider } from "@/components/providers/swr-provider"

type Props = {
  children: React.ReactNode
  params: {
    locale: string
  }
}

export default function LocaleLayout({ children, params: { locale } }: Props) {
  const messages = useMessages()

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen bg-background">
        <SWRProvider>
          <NextIntlClientProvider locale={locale} messages={messages}>
            {children}
          </NextIntlClientProvider>
        </SWRProvider>
      </body>
    </html>
  )
}
