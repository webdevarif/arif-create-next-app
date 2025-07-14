'use client';
import { useState } from 'react';
import { StoreEntityData } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { API_ROUTES } from '@/app/[locale]/lib/routes';

interface StoreInformationFormProps {
  store: StoreEntityData | null;
  storeId: number;
  onUpdate: () => void;
}

const StoreInformationForm = ({ store, storeId, onUpdate }: StoreInformationFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: store?.name || '',
  });
  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch(API_ROUTES.STORES.UPDATE(storeId), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (result.success) {
        toast({
          title: "Success",
          description: "Store information updated successfully",
        });
        onUpdate();
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update store information",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Basic Information</h2>
        <p className="text-sm text-muted-foreground mb-2">
          Update your store name. Store URL is not editable.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="name">Store Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter store name"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="url">Store URL</Label>
              <Input
                id="url"
                value={store?.url || ''}
                readOnly
                className="bg-muted cursor-not-allowed"
                tabIndex={-1}
              />
            </div>
          </div>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Icons.loader className="mr-2 h-4 w-4 animate-spin" />}
            Update
          </Button>
        </form>
      </section>
    </div>
  );
};

export default StoreInformationForm; 