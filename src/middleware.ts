import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { locales } from '@/app/[locale]/lib/navigation';
import { auth } from "@/app/[locale]/lib/auth";
import { removeLocalePrefix } from '@/app/[locale]/lib/utils';

import { 
  PUBLIC_ROUTES, 
  LOGIN, 
  API_AUTH_PREFIX, 
  AUTH_ROUTES, 
  PROTECTED_ROUTES, 
  DEFAULT_LOGIN_REDIRECT,
}
  from '@/app/[locale]/lib/routes';
  
// export const runtime = "experimental-edge";

// Create internationalization middleware with specified locales and settings
const intlMiddleware = createMiddleware({
  locales,
  localePrefix: 'as-needed',
  defaultLocale: 'bn'
});

// Function to check if the pathname matches any of the routes in the provided list
const isRouteMatched = (pathname: string, routes: string[]) => {
  return routes.some(route => pathname === route || pathname.startsWith(route + '/'));
};

// Function to check if the pathname is an upload API route
const isUploadApiRoute = (pathname: string) => {
  return pathname.startsWith('/api/upload/');
};

const authMiddleware = auth(async (req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
    const pathname = removeLocalePrefix(nextUrl.pathname); // Remove locale prefix from the pathname

  const isApiRoute = isRouteMatched(pathname, API_AUTH_PREFIX); // Check if it's an API route
  const isAuthRoute = isRouteMatched(pathname, AUTH_ROUTES); // Check if it's an authentication route
  const isPublicRoute = isRouteMatched(pathname, PUBLIC_ROUTES); // Check if it's a public route
  const isProtectedRoute = isRouteMatched(pathname, PROTECTED_ROUTES); // Check if it's a protected route
  const isUploadRoute = isUploadApiRoute(pathname); // Check if it's an upload API route
  
  // Handle different route scenarios
  if (isApiRoute || isUploadRoute) {
    return; // Don't modify API authentication routes or upload routes
  }

  if (isAuthRoute && isLoggedIn) {
    // Redirect logged-in users from auth routes
    return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
  }
  
  if (!isLoggedIn && isProtectedRoute) {
    // Redirect unauthorized users to login for protected routes
    return NextResponse.redirect(new URL(LOGIN, nextUrl));
  }

  if (isLoggedIn && (isPublicRoute || isProtectedRoute)) {
    // Apply internationalization for logged-in users on public or protected routes
    return intlMiddleware(req);
  }

  // Apply internationalization for all other cases
  return intlMiddleware(req);
});


// Main middleware function to handle requests
export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const cleanPathname = removeLocalePrefix(pathname); // Remove locale prefix from the pathname
  const isPublicPage = isRouteMatched(cleanPathname, PUBLIC_ROUTES); // Check if it's a public page
  const isUploadRoute = isUploadApiRoute(cleanPathname); // Check if it's an upload API route

  if (isUploadRoute) {
    return NextResponse.next(); // Skip middleware for upload routes
  }

  if (isPublicPage )  {
    return intlMiddleware(req); // Apply internationalization for public pages
  } else {
    return (authMiddleware as any)(req);// Apply authentication middleware for all other pages
  }
}

// Configuration for the middleware matcher
export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
export function corsMiddleware(request: NextRequest) {
  // Get the origin from the request headers
  // const origin = request.headers.get('origin') || '*'

  // Handle preflight requests
  // if (request.method === 'OPTIONS') {
  //   return new NextResponse(null, {
  //     status: 200,
  //     headers: {
  //       'Access-Control-Allow-Origin': origin,
  //       'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  //       'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
  //       'Access-Control-Max-Age': '86400',
  //     },
  //   })
  // }

  // Handle actual requests
  const response = NextResponse.next()

  // Add CORS headers to all responses
  response.headers.set('Access-Control-Allow-Origin', '*')
  // response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  // response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key')

  return response
}

// Configure which routes to run middleware on
export const corsConfig = {
  matcher: '/api/:path*',
}
