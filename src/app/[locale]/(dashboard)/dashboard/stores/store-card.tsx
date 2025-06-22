'use client';

import { Store } from '@/types/storeTypes';
import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/common/icons';
import { useStore } from '@/hooks/useStore';
import { toast } from 'sonner';
import Link from 'next/link';
import { ExternalLink, KeyRound, Copy, Settings, Trash2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { useStoreStatus } from '@/hooks/useStoreStatus';

interface StoreCardProps {
  store: Store;
}

export const StoreCard: React.FC<StoreCardProps> = ({ store }) => {
  const { status } = useStoreStatus(store.url);
  const [isCopied, setIsCopied] = useState(false);
  const { deleteStore, isDeleting, deleteError, resetDelete } = useStore();

  // Effect to handle delete errors
  useEffect(() => {
    if (deleteError) {
      toast.error('Failed to delete site', { description: deleteError.message });
      resetDelete(); // Clear the error state
    }
  }, [deleteError, resetDelete]);

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this site? This action cannot be undone.')) {
      const result = await deleteStore({ storeId: store.id });
      if (result) {
        toast.success('Site deleted successfully!');
      }
    }
  };

  const copyApiKey = () => {
    if (!store.api_key) return;
    navigator.clipboard.writeText(store.api_key);
    setIsCopied(true);
    toast.success('API Key copied to clipboard!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getConnectUrl = () => {
    if (!store.url || !store.api_key) return '#';
    const connectUrl = new URL('/wp-json/fast-courier/v1/store/connect', store.url);
    connectUrl.searchParams.append('api_key', store.api_key);
    connectUrl.searchParams.append('store_id', store.id.toString());
    connectUrl.searchParams.append('redirect_url', window.location.href);
    return connectUrl.toString();
  };

  const StatusBadge = () => {
    switch (status) {
      case 'checking':
        return <Badge variant="secondary">Checking...</Badge>;
      case 'connected':
        return <Badge variant="default" className="bg-green-500 text-white">Connected</Badge>;
      case 'disconnected':
        return <Badge variant="destructive">Disconnected</Badge>;
      case 'error':
        return <Badge variant="destructive">Invalid URL</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl font-bold">{store.name}</CardTitle>
          <StatusBadge />
        </div>
        <CardDescription>
          <a
            href={store.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-muted-foreground hover:underline"
          >
            {store.url} <ExternalLink className="h-3 w-3" />
          </a>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">API Key</Label>
          <div className="flex items-center space-x-2">
            <KeyRound className="h-4 w-4 text-muted-foreground" />
            <span className="font-mono text-sm bg-gray-100 p-2 rounded truncate flex-grow">{store.api_key}</span>
            <Button variant="ghost" size="icon" onClick={copyApiKey}>
              {isCopied ? <Icons.check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardContent>
      <CardFooter className="bg-gray-50/50 p-4 flex justify-between items-center mt-auto">
        <div className="text-xs text-muted-foreground">
            Created: {new Date(store.created_at).toLocaleDateString()}
        </div>
        <div className="flex items-center gap-2">
            {status === 'connected' && (
                <Button asChild variant="outline" size="sm">
                    <Link href={`/dashboard/s/${store.id}`}>
                        <Settings className="mr-2 h-4 w-4" />
                        Manage
                    </Link>
                </Button>
            )}
            {status === 'disconnected' && (
                <Button asChild>
                    <Link href={getConnectUrl()}>
                        <Icons.link className="mr-2 h-4 w-4" />
                        Connect
                    </Link>
                </Button>
            )}
            <Button variant="ghost" size="icon" onClick={handleDelete} disabled={isDeleting} className="text-red-500 hover:text-red-600 hover:bg-red-100">
                {isDeleting ? <Icons.loader className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            </Button>
        </div>
      </CardFooter>
    </Card>
  );
}; 