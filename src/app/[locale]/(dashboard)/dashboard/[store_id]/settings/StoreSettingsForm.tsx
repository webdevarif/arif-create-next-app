"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const OTP_OPTIONS = [
  { value: 0, label: "OFF" },
  { value: 1, label: "For All New Orders" },
  { value: 2, label: "For New Orders Only" },
  { value: 3, label: "For High Risk Only" },
  { value: 4, label: "For AI Risk Assessment" },
];

const ORDER_LIMIT_OPTIONS = [
  { value: 0, label: "No Limit" },
  { value: 21600, label: "6 Hours" },
  { value: 43200, label: "12 Hours" },
  { value: 86400, label: "24 Hours" },
];

export default function StoreSettingsForm({ storeId }: { storeId: number }) {
  const [otp, setOtp] = useState<number>(0);
  const [orderLimit, setOrderLimit] = useState<number>(86400);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/stores/${storeId}/settings`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setOtp(Number(data.data.phone_otp ?? 0));
          setOrderLimit(Number(data.data.order_limit ?? 86400));
        } else {
          toast.error(data.error || "Failed to load settings");
        }
      })
      .catch(() => toast.error("Failed to load settings"))
      .finally(() => setLoading(false));
  }, [storeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/stores/${storeId}/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone_otp: otp, order_limit: orderLimit }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Settings updated successfully");
      } else {
        toast.error(data.error || "Failed to update settings");
      }
    } catch {
      toast.error("Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-xl mx-auto mt-6">
      <CardHeader>
        <CardTitle>Store Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block mb-2 font-medium">Enable OTP</label>
            <Select value={String(otp)} onValueChange={(v) => setOtp(Number(v))} disabled={loading || saving}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select OTP Option" />
              </SelectTrigger>
              <SelectContent>
                {OTP_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={String(opt.value)}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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