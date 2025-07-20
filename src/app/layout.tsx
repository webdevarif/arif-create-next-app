import type { Metadata } from "next";
import "./globals.css";
import { sofia_pro } from "@/app/[locale]/lib/fonts";
import { Toaster } from "@/components/ui/sonner";
import { Poppins, Hind_Siliguri } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SWRProvider } from "@/components/providers/swr-provider";
import GsapProvider from "@/components/providers/gsap-provider";
import { LenisProvider } from "@/components/providers/lenis-provider";
import NProgressProvider from "@/components/providers/nprogress-provider";
import { SessionProvider } from 'next-auth/react';
import ReduxProvider from '@/components/providers/redux-provider';
import NotificationManager from '@/components/common/notification-manager';
import SessionActivityProvider from '@/components/providers/session-activity-provider';

export const metadata: Metadata = {
  title: "Fast Courier | a Quickier Courier Management System",
  description: "Fast Courier is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
};

type Props = {
  children: React.ReactNode;
};

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

const hind_siliguri = Hind_Siliguri({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
});

export default function RootLayout({
  children,
}: Props) {
  return (
    <html suppressHydrationWarning>
      <body className={`${sofia_pro.variable} ${hind_siliguri.variable} ${poppins.variable} min-h-screen bg-background`}>
        <SessionProvider>
          <ReduxProvider>
            <SWRProvider>
              <ThemeProvider>
                <GsapProvider>
                  <LenisProvider>
                    <NProgressProvider>
                      <SessionActivityProvider>
                        {children}
                      </SessionActivityProvider>
                    </NProgressProvider>
                  </LenisProvider>
                </GsapProvider>
              </ThemeProvider>
              <Toaster />
              <NotificationManager />
            </SWRProvider>
          </ReduxProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
