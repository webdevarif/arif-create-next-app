import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { setWpSiteSettings } from '@/store/storeSettingsSlice';

interface StoreSettingsData {
  phone_otp: string[];
  order_limit: number;
}

interface UseStoreSettingsReturn {
  settings: StoreSettingsData | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  updateSettings: (newSettings: Partial<StoreSettingsData>) => Promise<boolean>;
  refreshSettings: () => Promise<void>;
}

export const useStoreSettings = (storeId: number): UseStoreSettingsReturn => {
  const [settings, setSettings] = useState<StoreSettingsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useDispatch();

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/stores/${storeId}/settings`);
      const result = await response.json();
      
      if (response.ok && result.success && result.settings) {
        const wpSettings = {
          phone_otp: result.settings.phone_otp || [],
          order_limit: Number(result.settings.order_limit ?? 86400),
        };
        setSettings(wpSettings);
        dispatch(setWpSiteSettings(wpSettings));
      } else {
        setError(result.error || 'Failed to load settings');
        toast.error(result.error || 'Failed to load settings');
      }
    } catch (error) {
      const errorMessage = 'Failed to load settings';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: Partial<StoreSettingsData>): Promise<boolean> => {
    setSaving(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/stores/${storeId}/settings`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSettings),
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        // Update local state
        setSettings(prev => prev ? { ...prev, ...newSettings } : null);
        dispatch(setWpSiteSettings({ ...settings, ...newSettings }));
        toast.success('Settings updated successfully');
        return true;
      } else {
        setError(result.error || 'Failed to update settings');
        toast.error(result.error || 'Failed to update settings');
        return false;
      }
    } catch (error) {
      const errorMessage = 'Failed to update settings';
      setError(errorMessage);
      toast.error(errorMessage);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const refreshSettings = async () => {
    await loadSettings();
  };

  useEffect(() => {
    if (storeId) {
      loadSettings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId]);

  return {
    settings,
    loading,
    saving,
    error,
    updateSettings,
    refreshSettings,
  };
}; 