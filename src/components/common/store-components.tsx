import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { IconCircleCheckFilled, IconLoader, IconWifi, IconWifiOff, IconAlertTriangle, IconHelpCircle, IconCopy, IconExternalLink, IconCalendar, IconRefresh } from '@tabler/icons-react';
import { toast } from 'sonner';
import { ColumnDef } from '@tanstack/react-table';
import { StoreWithConnection } from '@/app/[locale]/types';

// ===== STORE STATUS BADGE =====

export type StoreStatus = 'connected' | 'disconnected' | 'error' | 'checking' | 'unknown';

interface StoreStatusBadgeProps {
  status?: StoreStatus;
  isVerified: boolean;
  showVerification?: boolean;
  onRecheck?: () => void;
  storeId?: number;
}

export function StoreStatusBadge({ status, isVerified, showVerification = true, onRecheck, storeId }: StoreStatusBadgeProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {showVerification && (
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {isVerified ? (
            <>
              <IconCircleCheckFilled className="fill-green-500 dark:fill-green-400 h-3 w-3 mr-1" />
              Verified
            </>
          ) : (
            <>
              <IconLoader className="h-3 w-3 mr-1 animate-spin" />
              Pending
            </>
          )}
        </Badge>
      )}
      
      {/* Only show connection status if it's not unknown */}
      {status === 'checking' && (
        <Badge variant="outline" className="font-normal">
          <IconLoader className="h-3 w-3 mr-1 animate-spin" />
          Checking
        </Badge>
      )}
      {status === 'connected' && (
        <Badge variant="primary" className="font-normal">
          <IconWifi className="h-3 w-3 mr-1" />
          Connected
        </Badge>
      )}
      {status === 'disconnected' && (
        <div className="flex items-center gap-2">
          <Badge variant="destructive" className="font-normal">
            <IconWifiOff className="h-3 w-3 mr-1" />
            Disconnected
          </Badge>
          {onRecheck && (
            <Button
              variant="outline"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                onRecheck();
              }}
            >
              <IconRefresh className="h-3 w-3 mr-1" />
              Recheck
            </Button>
          )}
        </div>
      )}
      {status === 'error' && (
        <div className="flex items-center gap-2">
          <Badge variant="destructive" className="font-normal">
            <IconAlertTriangle className="h-3 w-3 mr-1" />
            Error
          </Badge>
          {onRecheck && (
            <Button
              variant="outline"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                onRecheck();
              }}
            >
              <IconRefresh className="h-3 w-3 mr-1" />
              Retry
            </Button>
          )}
        </div>
      )}
      {/* Don't show unknown status - only show when we have actual results */}
    </div>
  );
}

// ===== API KEY DISPLAY =====

interface ApiKeyDisplayProps {
  apiKey?: string | null;
  showFull?: boolean;
  maxLength?: number;
}

export function ApiKeyDisplay({ apiKey, showFull = false, maxLength = 16 }: ApiKeyDisplayProps) {
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('API key copied to clipboard');
    } catch (err) {
      toast.error('Failed to copy API key');
    }
  };

  if (!apiKey) {
    return (
      <Badge variant="outline" className="text-muted-foreground px-1.5 font-mono text-xs">
        Not generated
      </Badge>
    );
  }

  const displayText = showFull ? apiKey : `${apiKey.slice(0, maxLength)}...`;

  return (
    <Button
      variant="outline"
      size="sm"
      className="text-muted-foreground rounded-full px-3 font-mono text-xs h-auto py-1 bg-white hover:bg-white cursor-pointer"
      onClick={(e) => {
        e.stopPropagation();
        copyToClipboard(apiKey);
      }}
    >
      <IconCopy className="h-4 w-4 text-muted-foreground me-2" />
      {displayText}
    </Button>
  );
}

// ===== TABLE CONFIGURATION =====

export interface StoreTableConfigProps {
  connectionStatuses: Record<number, StoreStatus>;
  onStoreClick: (store: StoreWithConnection) => void;
  onCheckConnection: (storeId: number) => void;
  onEditStore: (storeId: number) => void;
  onViewDetails: (storeId: number) => void;
  onRegenerateApiKey: (store: StoreWithConnection) => void;
  onDeleteStore: (store: StoreWithConnection) => void;
  onVerifyStore?: (store: StoreWithConnection) => void;
  onActivateStore?: (store: StoreWithConnection) => void;
  onDeactivateStore?: (store: StoreWithConnection) => void;
}

export function createStoreTableColumns({
  connectionStatuses,
  onStoreClick,
  onCheckConnection,
  onEditStore,
  onViewDetails,
  onRegenerateApiKey,
  onDeleteStore,
  onVerifyStore,
  onActivateStore,
  onDeactivateStore
}: StoreTableConfigProps): ColumnDef<StoreWithConnection>[] {
  return [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          #{row.original.id}
        </Badge>
      ),
    },
    {
      accessorKey: "name",
      header: "Store Name",
      cell: ({ row }) => {
        return (
          <div className="flex flex-col gap-1">
            <Button 
              variant="link" 
              className="text-foreground w-fit px-0 text-left h-auto p-0"
              onClick={() => onStoreClick(row.original)}
            >
              {row.original.name || 'Unnamed Store'}
            </Button>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <IconExternalLink className="h-3 w-3" />
              <span className="truncate max-w-40">{row.original.url}</span>
            </div>
          </div>
        )
      },
      enableHiding: false,
    },
    {
      accessorKey: "api_key",
      header: "API Key",
      cell: ({ row }) => <ApiKeyDisplay apiKey={row.original.api_key} />,
    },
    {
      accessorKey: "is_verified",
      header: "Status",
      cell: ({ row }) => {
        const storeId = row.original.id;
        const status = storeId ? connectionStatuses[storeId] : undefined;
        
        // Only show connection status if we have actual results (not undefined/unknown)
        const showConnectionStatus = status && status !== 'unknown';
        
        return (
          <StoreStatusBadge 
            status={status} 
            isVerified={row.original.is_verified || false}
            showVerification={true}
            onRecheck={storeId && showConnectionStatus ? () => onCheckConnection(storeId) : undefined}
            storeId={storeId}
          />
        );
      },
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <IconCalendar className="h-3 w-3" />
          {row.original.created_at ? new Date(row.original.created_at).toLocaleDateString() : 'N/A'}
        </div>
      ),
    },
  ];
}

export function createStoreTableActions({
  onCheckConnection,
  onEditStore,
  onViewDetails,
  onRegenerateApiKey,
  onDeleteStore,
  onVerifyStore,
  onActivateStore,
  onDeactivateStore
}: StoreTableConfigProps) {
  const baseActions = [
    {
      label: "Edit",
      onClick: (row: StoreWithConnection) => {
        if (row.id) onEditStore(row.id);
      },
    },
    {
      label: "View Details",
      onClick: (row: StoreWithConnection) => {
        if (row.id) onViewDetails(row.id);
      },
    },
    {
      label: "Check Connection",
      onClick: (row: StoreWithConnection) => {
        if (row.id) onCheckConnection(row.id);
      },
    },
    {
      label: "Regenerate API Key",
      onClick: (row: StoreWithConnection) => {
        onRegenerateApiKey(row);
      },
    },
    {
      label: "Delete",
      onClick: (row: StoreWithConnection) => {
        onDeleteStore(row);
      },
      variant: "destructive" as const,
    },
  ];

  const pendingActions = [
    {
      label: "Verify",
      onClick: (row: StoreWithConnection) => {
        onVerifyStore?.(row);
      },
    },
    ...baseActions.filter(action => action.label !== "Verify"),
  ];

  const activeActions = [
    {
      label: "Deactivate",
      onClick: (row: StoreWithConnection) => {
        onDeactivateStore?.(row);
      },
    },
    ...baseActions.filter(action => action.label !== "Deactivate"),
  ];

  const inactiveActions = [
    {
      label: "Activate",
      onClick: (row: StoreWithConnection) => {
        onActivateStore?.(row);
      },
    },
    ...baseActions.filter(action => action.label !== "Activate"),
  ];

  return {
    baseActions,
    pendingActions,
    activeActions,
    inactiveActions,
  };
} 