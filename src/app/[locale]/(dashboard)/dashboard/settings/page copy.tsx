'use client';

import React, { useState, useTransition } from 'react';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import DashLayout from '@/components/layouts/DashLayout';
import { Heading, Text } from '@/components/common/typography';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, Eye, EyeOff, Check, Crown, Zap, Star, Building } from 'lucide-react';
import { SUBSCRIPTION_PLANS, formatLimit } from '@/app/[locale]/lib/subscription-config';
import { updateProfileAction, changePasswordAction, changePlanAction } from '@/app/[locale]/actions/authActions';
import { 
  accountFormSchema, 
  AccountFormSchemaType,
  changePasswordFormSchema, 
  ChangePasswordFormSchemaType 
} from '@/app/[locale]/types/schemas';
import { FormFieldSkeleton, SkeletonCard, QuickSkeleton } from '@/components/common/skeleton';
import FormAccountInformation from './_components/FormAccountInformation';
import ChangePasswordForm from './_components/FormChangePassword';
import FormPricingPlans from './_components/FormPricingPlans';
import PageContent from './page-content';

// Main Settings Page
const SettingsPage = () => {
  return (
    <DashLayout className="bg-card">
      <PageContent />
      {/* <header className="space-y-2 mb-6">
        <Heading as="h3" size="2xl" className="text-2xl font-bold">
          Settings
        </Heading>
        <Text as="p" className="text-sm text-muted-foreground">
          Manage your account settings and preferences.
        </Text>
      </header>
      <div className="mt-4">
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="plans">Plans</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>
          <TabsContent value="general" className="mt-6">
            <FormAccountInformation />
          </TabsContent>
          <TabsContent value="security" className="mt-6">
            <ChangePasswordForm />
          </TabsContent>
          <TabsContent value="plans" className="mt-6">
            <FormPricingPlans />
          </TabsContent>
          <TabsContent value="notifications" className="mt-6">
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              <Text>Notification settings will be available soon.</Text>
            </div>
          </TabsContent>
        </Tabs>  
      </div> */}
    </DashLayout>
  );
};

export default SettingsPage;