import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';

export default function StoreNotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Store Not Found Icon */}
        <div className="relative">
          <div className="w-24 h-24 mx-auto bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center">
            <Icons.storePlus className="h-12 w-12 text-slate-400 dark:text-slate-600" />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
            Store Not Found
          </h1>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            The store you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to access it. It might have been deleted or moved.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild className="bg-primary hover:bg-primary/90">
            <Link href="/dashboard/stores">
              <Icons.storePlus className="h-4 w-4 mr-2" />
              View All Stores
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard">
              <Icons.home className="h-4 w-4 mr-2" />
              Go to Dashboard
            </Link>
          </Button>
        </div>

        {/* Decorative Elements */}
        <div className="flex justify-center space-x-2 pt-8">
          <div className="w-2 h-2 bg-slate-300 dark:bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-slate-300 dark:bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-slate-300 dark:bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
} 