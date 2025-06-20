"use client"

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Truck, RefreshCw, Plus, X } from 'lucide-react';
import { useBulkCourierData } from '@/hooks/useCourier';

interface BulkCourierDataCardProps {
  storeId: string;
}

export function BulkCourierDataCard({ storeId }: BulkCourierDataCardProps) {
  const [phones, setPhones] = useState<string[]>(['']);
  const [results, setResults] = useState<any[]>([]);
  const { bulkUpdateCourierData, isBulkUpdating } = useBulkCourierData(storeId);

  const addPhone = () => {
    setPhones([...phones, '']);
  };

  const removePhone = (index: number) => {
    if (phones.length > 1) {
      setPhones(phones.filter((_, i) => i !== index));
    }
  };

  const updatePhone = (index: number, value: string) => {
    const newPhones = [...phones];
    newPhones[index] = value;
    setPhones(newPhones);
  };

  const handleBulkUpdate = async () => {
    const validPhones = phones.filter(phone => phone.trim() !== '');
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
        {/* Phone Inputs */}
        <div>
          <Label className="text-sm font-medium">Phone Numbers</Label>
          <div className="space-y-2 mt-2">
            {phones.map((phone, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={phone}
                  onChange={(e) => updatePhone(index, e.target.value)}
                  placeholder="Enter phone number"
                  className="flex-1"
                />
                {phones.length > 1 && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => removePhone(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={addPhone}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Phone Number
            </Button>
          </div>
        </div>

        {/* Bulk Update Button */}
        <Button
          onClick={handleBulkUpdate}
          disabled={isBulkUpdating || phones.every(phone => phone.trim() === '')}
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

        {/* Results */}
        {results.length > 0 && (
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
        )}
      </CardContent>
    </Card>
  );
} 