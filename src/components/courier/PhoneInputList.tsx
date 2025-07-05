"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, X } from 'lucide-react';

interface PhoneInputListProps {
  phones: string[];
  onPhonesChange: (phones: string[]) => void;
}

/**
 * A component for managing a dynamic list of phone number inputs.
 * @param {string[]} phones - The current list of phone numbers.
 * @param {(phones: string[]) => void} onPhonesChange - Callback to update the parent component's state.
 */
export function PhoneInputList({ phones, onPhonesChange }: PhoneInputListProps) {
  const addPhone = () => {
    onPhonesChange([...phones, '']);
  };

  const removePhone = (index: number) => {
    if (phones.length > 1) {
      onPhonesChange(phones.filter((_, i) => i !== index));
    }
  };

  const updatePhone = (index: number, value: string) => {
    const newPhones = [...phones];
    newPhones[index] = value;
    onPhonesChange(newPhones);
  };

  return (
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
  );
}
