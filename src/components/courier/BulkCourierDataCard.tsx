"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Truck, RefreshCw } from 'lucide-react';
import { useBulkCourierData } from '@/app/[locale]/hooks/useCourier';
import { PhoneInputList } from './PhoneInputList';
import { BulkResultDisplay } from './BulkResultDisplay';

interface BulkCourierDataCardProps {
  storeId: string;
}

export function BulkCourierDataCard({ storeId }: BulkCourierDataCardProps) {
  const [phones, setPhones] = useState<string[]>(['']);
  const [results, setResults] = useState<any[]>([]);
  const { bulkUpdateCourierData, isBulkUpdating } = useBulkCourierData(storeId);

  const handleBulkUpdate = async () => {
    const validPhones = phones.filter((phone) => phone.trim() !== '');
    if (validPhones.length === 0) return;

    try {
      const result = await bulkUpdateCourierData(validPhones);
      setResults(result.results || []);
    } catch (error) {
      console.error('Bulk update failed:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5" />
          Bulk Courier Data Update
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <PhoneInputList phones={phones} onPhonesChange={setPhones} />

        <Button
          onClick={handleBulkUpdate}
          disabled={isBulkUpdating || phones.every((phone) => phone.trim() === '')}
          className="w-full"
        >
          {isBulkUpdating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              Updating...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4 mr-2" />
              Update All Courier Data
            </>
          )}
        </Button>

        <BulkResultDisplay results={results} />
      </CardContent>
    </Card>
  );
}
