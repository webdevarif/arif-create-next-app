import React from 'react';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe, Link as LinkIcon, CheckCircle2, XCircle } from 'lucide-react';

const WebsitesPage = async () => {
  const session = await auth();
  
  // Get stores for the current user
  const stores = await db.stores.findMany({
    where: {
      owner_id: parseInt(session?.user?.id || '0')
    },
    orderBy: {
      created_at: 'desc'
    }
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold md:text-2xl">Websites</h2>
      </div>

      {stores.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Globe className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No websites connected</h3>
            <p className="text-muted-foreground text-center mb-4">
              Connect your first website to start managing your courier services
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <Link key={store.id} href={`/dashboard/s/${store.id}`}>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      {/* <img
                        src={`https://image.thum.io/get/width/120/crop/200/${store.url}`}
                        alt={store.name}
                        className="w-10 h-10 rounded object-cover border"
                      /> */}
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {store.name}
                          {store.is_verified ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </CardTitle>
                        <CardDescription className="mt-1">{store.url}</CardDescription>
                      </div>
                    </div>
                    <Badge variant={store.is_active ? "default" : "secondary"}>
                      {store.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    <p>Username: {store.username}</p>
                    <p>API Key: {store.api_key.slice(0, 8)}...</p>
                    <p>API Key: {store.api_key}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default WebsitesPage;