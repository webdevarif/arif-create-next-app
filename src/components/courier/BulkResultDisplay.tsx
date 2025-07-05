import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

interface BulkResultDisplayProps {
  results: {
    phone: string;
    success: boolean;
  }[];
}

/**
 * Displays the results of a bulk operation.
 * @param {Array} results - A list of result objects, each with a phone and success status.
 */
export function BulkResultDisplay({ results }: BulkResultDisplayProps) {
  if (results.length === 0) {
    return null;
  }

  return (
    <div>
      <Label className="text-sm font-medium">Results</Label>
      <div className="space-y-2 mt-2">
        {results.map((result, index) => (
          <div key={index} className="flex items-center justify-between p-2 border rounded">
            <span className="text-sm">{result.phone}</span>
            <Badge variant={result.success ? 'default' : 'destructive'}>
              {result.success ? 'Success' : 'Failed'}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
