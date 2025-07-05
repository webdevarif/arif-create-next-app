import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, Truck } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  message: string;
  onAction: () => void;
  actionText: string;
  isActionInProgress?: boolean;
}

/**
 * A reusable component to display an empty state within a card.
 * @param {string} title - The title for the card header.
 * @param {string} message - The message to display.
 * @param {() => void} onAction - The function to call when the action button is clicked.
 * @param {string} actionText - The text for the action button.
 * @param {boolean} [isActionInProgress=false] - Whether the action is in progress.
 */
export function EmptyState({
  title,
  message,
  onAction,
  actionText,
  isActionInProgress = false,
}: EmptyStateProps) {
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
          <p className="text-gray-600 mb-4">{message}</p>
          <Button onClick={onAction} disabled={isActionInProgress}>
            {isActionInProgress ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                {actionText}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
