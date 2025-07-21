'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import ChatInterface from './chat-interface';
import WidgetConfig from './widget-config';

interface AIChatPageWrapperProps {
  storeId: number;
  storeUrl: string;
}

const AIChatPageWrapper: React.FC<AIChatPageWrapperProps> = ({ storeId, storeUrl }) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icons.ai className="h-5 w-5" />
            AI Chat Assistant
          </CardTitle>
          <CardDescription>
            Manage your AI chat assistant and embed it on your website
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChatInterface storeId={storeId} />
        </CardContent>
      </Card>
    </div>
  );
};

export default AIChatPageWrapper; 