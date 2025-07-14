"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { API_ROUTES } from "@/app/[locale]/lib/routes";
import ReactSelect from "react-select";

interface OTPOption {
  value: string;
  label: string;
}

const OTP_OPTIONS: OTPOption[] = [
  { value: "ALL_USER", label: "For All Users" },
  { value: "NEW_CUSTOMER", label: "For New Customers Only" },
  { value: "HIGH_RISK", label: "For High Risk Orders" },
  { value: "AI_ASSESSMENT", label: "For AI Risk Assessment" },
];

const ORDER_LIMIT_OPTIONS = [
  { value: 0, label: "No Limit" },
  { value: 21600, label: "6 Hours" },
  { value: 43200, label: "12 Hours" },
  { value: 86400, label: "1 Day" },
  { value: 172800, label: "2 Days" },
];

export default function StoreSettingsForm({ storeId }: { storeId: number }) {
  const [selectedOtps, setSelectedOtps] = useState<string[]>([]);
  const [orderLimit, setOrderLimit] = useState<number>(86400);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(API_ROUTES.STORES.BY_ID(storeId) + '/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          // Handle both array and single value for backward compatibility
          const otpData = data.data.phone_otp;
          if (Array.isArray(otpData)) {
            setSelectedOtps(otpData);
          } else if (otpData !== undefined && otpData !== null) {
            // Convert single value to array format for UI
            const otpValue = String(otpData);
            if (otpValue === "" || otpValue === "0") setSelectedOtps([]);
            else if (otpValue === "ALL_USER") setSelectedOtps(["ALL_USER"]);
            else if (otpValue === "NEW_CUSTOMER") setSelectedOtps(["NEW_CUSTOMER"]);
            else if (otpValue === "HIGH_RISK") setSelectedOtps(["HIGH_RISK"]);
            else if (otpValue === "AI_ASSESSMENT") setSelectedOtps(["AI_ASSESSMENT"]);
            else setSelectedOtps([]);
          } else {
            setSelectedOtps([]);
          }
          setOrderLimit(Number(data.data.order_limit ?? 86400));
        } else {
          toast.error(data.error || "Failed to load settings");
        }
      })
      .catch(() => toast.error("Failed to load settings"))
      .finally(() => setLoading(false));
  }, [storeId]);

  const handleOtpChange = (selectedOptions: readonly OTPOption[] | null) => {
    const values = selectedOptions ? selectedOptions.map((option) => option.value) : [];
    setSelectedOtps(values);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Prepare request body - only send fields that are being updated
      const requestBody: any = {};
      
      // Always include phone_otp as array
      requestBody.phone_otp = selectedOtps;
      
      // Only include order_limit if it's greater than 0 AND different from the default
      // This matches the pattern of your successful API call
      if (orderLimit > 0 && orderLimit !== 86400) {
        requestBody.order_limit = orderLimit;
      }
      
      console.log('Original orderLimit:', orderLimit);
      console.log('OrderLimit type:', typeof orderLimit);
      console.log('Sending request body:', requestBody);
      console.log('JSON stringified body:', JSON.stringify(requestBody));
      
      const res = await fetch(API_ROUTES.STORES.BY_ID(storeId) + '/settings', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      const data = await res.json();
      console.log('Response:', data);
      if (data.success) {
        toast.success("Settings updated successfully");
      } else {
        toast.error(data.error || "Failed to update settings");
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  // Get selected options for react-select
  const selectedOtpOptions = OTP_OPTIONS.filter(option => selectedOtps.includes(option.value));

  return (
    <Card className="max-w-xl mx-auto mt-6">
      <CardHeader>
        <CardTitle>Store Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block mb-2 font-medium">Enable OTP</label>
            <ReactSelect<OTPOption, true>
              isMulti
              options={OTP_OPTIONS}
              value={selectedOtpOptions}
              onChange={handleOtpChange}
              isDisabled={loading || saving}
              placeholder="Select OTP options..."
              className="text-sm"
              classNamePrefix="react-select"
              styles={{
                control: (provided: any) => ({
                  ...provided,
                  minHeight: '40px',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  backgroundColor: 'hsl(var(--background))',
                  '&:hover': {
                    borderColor: 'hsl(var(--border))',
                  },
                }),
                option: (provided: any, state: any) => ({
                  ...provided,
                  backgroundColor: state.isSelected 
                    ? 'hsl(var(--primary))' 
                    : state.isFocused 
                    ? 'hsl(var(--accent))' 
                    : 'transparent',
                  color: state.isSelected 
                    ? 'hsl(var(--primary-foreground))' 
                    : 'hsl(var(--foreground))',
                  '&:hover': {
                    backgroundColor: state.isSelected 
                      ? 'hsl(var(--primary))' 
                      : 'hsl(var(--accent))',
                  },
                }),
                multiValue: (provided: any) => ({
                  ...provided,
                  backgroundColor: 'hsl(var(--primary))',
                  color: 'hsl(var(--primary-foreground))',
                }),
                multiValueLabel: (provided: any) => ({
                  ...provided,
                  color: 'hsl(var(--primary-foreground))',
                }),
                multiValueRemove: (provided: any) => ({
                  ...provided,
                  color: 'hsl(var(--primary-foreground))',
                  '&:hover': {
                    backgroundColor: 'hsl(var(--primary))',
                    color: 'hsl(var(--primary-foreground))',
                  },
                }),
              }}
            />
          </div>
          <div>
            <label className="block mb-2 font-medium">Daily Order Limit</label>
            <Select value={String(orderLimit)} onValueChange={(v) => setOrderLimit(Number(v))} disabled={loading || saving}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Order Limit" />
              </SelectTrigger>
              <SelectContent>
                {ORDER_LIMIT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={String(opt.value)}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={loading || saving} className="w-full">
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
} 