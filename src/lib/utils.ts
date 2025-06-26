import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { locales } from '@/lib/navigation';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Function to remove the locale prefix from the pathname
export const removeLocalePrefix = (pathname: string) => {
  for (const locale of locales) {
    if (pathname.startsWith(`/${locale}`)) {
      return pathname.replace(`/${locale}`, '') || '/';
    }
  }
  return pathname;
};

export const hexToHSL = (hex: string): string => {
  // Remove the leading # if present
  hex = hex.replace(/^#/, '');

  // Parse the hex string into RGB components
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) throw new Error('Invalid hex code');

  let r = parseInt(result[1], 16);
  let g = parseInt(result[2], 16);
  let b = parseInt(result[3], 16);

  // Convert RGB to the range 0-1
  r /= 255;
  g /= 255;
  b /= 255;

  // Find the maximum and minimum values to get the lightness
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: break;
    }
    h /= 6;
  }

  h = Math.round(h * 360);
  s = Math.round(s * 100);
  l = Math.round(l * 100);

  // Return the HSL value as a formatted string
  return `${h} ${s}% ${l}%`;
};

export function getProtocol(req: Request) {
  const forwardedProto = req.headers.get("x-forwarded-proto");
  return forwardedProto ? forwardedProto : "http"; // fallback for local development
}

// export const getStoreById = async (storeId: string) => {
//   try {
//     const response = await fetch(`/api/stores/${storeId}`)
//     if (!response.ok) {
//       console.error("Store fetch failed:", response.status)
//       return null
//     }
//     const store = await response.json()
//     console.log("Raw store response:", store)
//     return store
//   } catch (error) {
//     console.error("Error fetching store:", error)
//     return null
//   }
// }

// export function generateOrderId() {
//   const timestamp = Date.now().toString().slice(-6)
//   const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
//   return `co__${timestamp}${randomNum}`
// }

// export function formatDate(date: string | Date) {
//   return new Date(date).toLocaleDateString('en-US', {
//     year: 'numeric',
//     month: 'short',
//     day: 'numeric',
//     hour: '2-digit',
//     minute: '2-digit',
//   });
// }
