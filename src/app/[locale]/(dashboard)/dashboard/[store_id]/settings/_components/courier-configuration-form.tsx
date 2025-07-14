'use client';
import { useState, useEffect } from 'react';
import { StoreEntityData } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { API_ROUTES } from '@/app/[locale]/lib/routes';

interface CourierConfigurationFormProps {
  store: StoreEntityData | null;
  storeId: number;
  onUpdate: () => void;
}

type SteadfastStatus = 'idle' | 'checking' | 'active' | 'error';

const CourierConfigurationForm = ({ store, storeId, onUpdate }: CourierConfigurationFormProps) => {
  const { toast } = useToast();
  // Local state for Steadfast
  const [apiKey, setApiKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [status, setStatus] = useState<SteadfastStatus>('idle');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync with store
  useEffect(() => {
    if (store?.steadfast_apikey && store?.steadfast_secretkey) {
      setApiKey(store.steadfast_apikey);
      setSecretKey(store.steadfast_secretkey);
      setStatus('active');
    } else {
      setApiKey('');
      setSecretKey('');
      setStatus('idle');
    }
    setError(null);
  }, [store]);

  // Check credentials
  const handleCheck = async () => {
    setIsLoading(true);
    setError(null);
    setStatus('checking');
    try {
      const res = await fetch(API_ROUTES.COURIER.STEADFAST_CHECK_BALANCE(storeId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: apiKey, secret_key: secretKey })
      });
      const result = await res.json();
      if (result.success) {
        // Save keys to store
        const saveRes = await fetch(API_ROUTES.STORES.BY_ID(storeId), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steadfast_apikey: apiKey, steadfast_secretkey: secretKey })
        });
        const saveResult = await saveRes.json();
        if (saveResult.success) {
          setStatus('active');
          toast({ title: 'Activated', description: 'Steadfast credentials saved and activated.' });
          onUpdate();
        } else {
          setStatus('idle');
          setError(saveResult.error || 'Failed to save credentials');
        }
      } else {
        setStatus('error');
        setError(result.error || 'Invalid credentials');
      }
    } catch (e) {
      setStatus('error');
      setError('Network or server error');
    } finally {
      setIsLoading(false);
    }
  };

  // Deactivate
  const handleDeactivate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(API_ROUTES.STORES.BY_ID(storeId), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ steadfast_apikey: '', steadfast_secretkey: '' })
      });
      const result = await res.json();
      if (result.success) {
        setApiKey('');
        setSecretKey('');
        setStatus('idle');
        toast({ title: 'Deactivated', description: 'Steadfast credentials removed.' });
        onUpdate();
      } else {
        setError(result.error || 'Failed to deactivate');
      }
    } catch (e) {
      setError('Network or server error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="space-y-8" onSubmit={e => e.preventDefault()}>
      {/* Steadfast Configuration */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Icons.package className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Steadfast Configuration</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-2">
          Configure your Steadfast API credentials for order creation and tracking
        </p>
        {status === 'active' ? (
          <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center gap-3">
              <Icons.check className="h-5 w-5 text-green-600" />
              <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">
                Activated
              </Badge>
            </div>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleDeactivate}
              disabled={isLoading}
            >
              {isLoading ? <Icons.loader className="h-4 w-4 animate-spin" /> : 'Deactivate'}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="steadfast_apikey">API Key</Label>
              <Input
                id="steadfast_apikey"
                type="text"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="Enter Steadfast API key"
                disabled={isLoading || status === 'checking'}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="steadfast_secretkey">Secret Key</Label>
              <Input
                id="steadfast_secretkey"
                type="text"
                value={secretKey}
                onChange={e => setSecretKey(e.target.value)}
                placeholder="Enter Steadfast secret key"
                disabled={isLoading || status === 'checking'}
              />
            </div>
            {error && <div className="text-sm text-red-600">{error}</div>}
            <Button
              type="button"
              onClick={handleCheck}
              disabled={isLoading || !apiKey || !secretKey || status === 'checking'}
              className="mt-2"
            >
              {isLoading || status === 'checking' ? <Icons.loader className="h-4 w-4 animate-spin" /> : 'Check'}
            </Button>
          </div>
        )}
      </section>
      <Separator />
      {/* Pathao Configuration */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Icons.package className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Pathao Configuration</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-2">
          Configure your Pathao API credentials for order creation and tracking
        </p>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="pathao_client_id">Client ID</Label>
            <Input
              id="pathao_client_id"
              value={store?.pathao_client_id || ''}
              onChange={(e) => {
                // Handle pathao_client_id change
              }}
              placeholder="Enter Pathao client ID"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="pathao_client_secret">Client Secret</Label>
            <Input
              id="pathao_client_secret"
              type="password"
              value={store?.pathao_client_secret || ''}
              onChange={(e) => {
                // Handle pathao_client_secret change
              }}
              placeholder="Enter Pathao client secret"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="pathao_grant_type">Grant Type</Label>
            <Input
              id="pathao_grant_type"
              value={store?.pathao_grant_type || ''}
              onChange={(e) => {
                // Handle pathao_grant_type change
              }}
              placeholder="password"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="pathao_username">Username</Label>
            <Input
              id="pathao_username"
              value={store?.pathao_username || ''}
              onChange={(e) => {
                // Handle pathao_username change
              }}
              placeholder="Enter Pathao username"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="pathao_password">Password</Label>
            <Input
              id="pathao_password"
              type="password"
              value={store?.pathao_password || ''}
              onChange={(e) => {
                // Handle pathao_password change
              }}
              placeholder="Enter Pathao password"
            />
          </div>
        </div>
      </section>
    </form>
  );
};

export default CourierConfigurationForm; 