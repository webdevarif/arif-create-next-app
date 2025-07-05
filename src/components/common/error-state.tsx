import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, Truck } from 'lucide-react';

interface ErrorStateProps {
  title: string;
  errorMessage: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

/**
 * A reusable component to display an error state within a card.
 * @param {string} title - The title for the card header.
 * @param {string} errorMessage - The error message to display.
 * @param {() => void} onRetry - The function to call when the retry button is clicked.
 * @param {boolean} [isRetrying=false] - Whether the retry action is in progress.
 */
export function ErrorState({ title, errorMessage, onRetry, isRetrying = false }: ErrorStateProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center p-4">
          <p className="text-red-600 mb-4">{errorMessage}</p>
          <Button onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                Retrying...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
