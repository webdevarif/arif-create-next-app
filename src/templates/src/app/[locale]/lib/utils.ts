import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function removeLocalePrefix(pathname: string): string {
  // Remove locale prefix from pathname (e.g., /en/dashboard -> /dashboard)
  const localePattern = new RegExp('^/[a-z]{2}(/|$)');
  return pathname.replace(localePattern, '/');
}

export class PasswordUtils {
  static async hashPassword(password: string): Promise<string> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.hash(password, 12);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.compare(password, hashedPassword);
  }
}
