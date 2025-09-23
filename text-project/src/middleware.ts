import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { locales } from '@/app/[locale]/lib/navigation';

import { removeLocalePrefix } from '@/app/[locale]/lib/utils';



// Create internationalization middleware with specified locales and settings
const intlMiddleware = createMiddleware({
  locales,
  localePrefix: 'as-needed',
  defaultLocale: 'en'
});

// Function to check if the pathname matches any of the routes in the provided list
const isRouteMatched = (pathname: string, routes: string[]) => {
  return routes.some(route => pathname === route || pathname.startsWith(route + '/'));
};



// Main middleware function to handle requests
export default function middleware(req: NextRequest) {
  
  // Apply internationalization middleware for all requests
  return intlMiddleware(req);
  
}

// Configuration for the middleware matcher
export const config = {
  matcher: [
    '/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};