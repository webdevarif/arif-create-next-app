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
import { SUBSCRIPTION_PLANS, formatLimit } from '@/lib/subscription-config';
import { updateProfileAction, changePasswordAction, changePlanAction } from '@/actions/authActions';
import { 
  accountFormSchema, 
  AccountFormSchemaType,
  changePasswordFormSchema, 
  ChangePasswordFormSchemaType 
} from '@/types/schemas';
import { FormFieldSkeleton, SkeletonCard, QuickSkeleton } from '@/components/common/skeleton';

interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
  popular?: boolean;
  icon: React.ReactNode;
  description: string;
}

const plans: Plan[] = [
  {
    id: 'FREE',
    name: 'Free',
    price: 0,
    description: 'Perfect for small businesses getting started',
    features: [
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[0].max_stores)} store${SUBSCRIPTION_PLANS[0].max_stores !== 1 ? 's' : ''}`,
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[0].max_orders)} orders per month`,
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[0].max_customers)} customers`,
      'Basic courier integration (Steadfast)',
      'Email support',
      'Basic analytics'
    ],
    icon: <Star className="h-5 w-5" />
  },
  {
    id: 'BASIC',
    name: 'Basic',
    price: 1500,
    description: 'Ideal for growing businesses',
    features: [
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[1].max_stores)} stores`,
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[1].max_orders)} orders per month`,
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[1].max_customers)} customers`,
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[1].max_otps)} OTPs per month`,
      'Advanced courier integration (Steadfast + Pathao)',
      'AI summary enabled',
      'Priority email support',
      'Advanced analytics dashboard'
    ],
    popular: true,
    icon: <Zap className="h-5 w-5" />
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: 2600,
    description: 'For established businesses with high volume',
    features: [
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[2].max_stores)} stores`,
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[2].max_orders)} orders per month`,
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[2].max_customers)} customers`,
      `Up to ${formatLimit(SUBSCRIPTION_PLANS[2].max_otps)} OTPs per month`,
      'All courier integrations',
      'AI summary enabled',
      'Blacklist management',
      'Abandoned cart recovery',
      'Phone & email support',
      'Advanced analytics',
      'API access'
    ],
    icon: <Crown className="h-5 w-5" />
  },
  {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    price: 7000,
    description: 'For large enterprises with unlimited needs',
    features: [
      'Unlimited stores',
      'Unlimited orders',
      'Unlimited customers',
      'Unlimited OTPs',
      'All courier integrations',
      'AI summary enabled',
      'Blacklist management',
      'Abandoned cart recovery',
      'Custom integrations',
      'Dedicated support',
      'Advanced analytics',
      'Full API access'
    ],
    icon: <Building className="h-5 w-5" />
  }
];

// Account Information Form Component
const AccountInformationForm = () => {
  const { data: session, update } = useSession();
  console.log('Session:', session); // <-- Debug: print session object
  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<AccountFormSchemaType>({
    resolver: zodResolver(accountFormSchema),
    defaultValues: {
      name: session?.user?.name || '',
      username: session?.user?.username || '',
      email: session?.user?.email || '',
      phone: session?.user?.phone || '',
    },
  });

  // Update form when session changes
  React.useEffect(() => {
    if (session?.user) {
      form.reset({
        name: session.user.name || '',
        username: session.user.username || '',
        email: session.user.email || '',
        phone: session.user.phone || '',
      });
    }
  }, [session, form]);

  const onSubmit = async (data: AccountFormSchemaType) => {
    startTransition(async () => {
      try {
        const result = await updateProfileAction({
          name: data.name,
          username: data.username,
          phone: data.phone,
        });

        if (result.success) {
          toast.success('Profile updated successfully!');
          await update(); // Update session
          setIsEditing(false);
        } else {
          toast.error(result.error || 'Failed to update profile');
        }
      } catch (error) {
        toast.error('An error occurred while updating profile');
      }
    });
  };

  if (!session?.user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>
            Update your personal information and account details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormFieldSkeleton fields={4} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Information</CardTitle>
        <CardDescription>
          Update your personal information and account details.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input {...field} disabled={!isEditing || isPending} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input {...field} disabled={!isEditing || isPending} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" disabled={true} />
                  </FormControl>
                  <FormMessage />
                  <p className="text-xs text-muted-foreground">
                    Email cannot be changed. Contact support if you need to update your email address.
                  </p>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input {...field} disabled={!isEditing || isPending} placeholder="Enter your phone number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2">
              {!isEditing ? (
                <Button 
                  type="button" 
                  onClick={() => setIsEditing(true)}
                  variant="outline"
                >
                  Edit Information
                </Button>
              ) : (
                <>
                  <Button type="submit" disabled={isPending}>
                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                  <Button 
                    type="button" 
                    onClick={() => {
                      setIsEditing(false);
                      form.reset();
                    }}
                    variant="outline"
                    disabled={isPending}
                  >
                    Cancel
                  </Button>
                </>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

// Change Password Form Component
const ChangePasswordForm = () => {
  const [isPending, startTransition] = useTransition();
  const [showPasswords, setShowPasswords] = React.useState({
    current: false,
    new: false,
    confirm: false,
  });

  const form = useForm<ChangePasswordFormSchemaType>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ChangePasswordFormSchemaType) => {
    startTransition(async () => {
      try {
        const result = await changePasswordAction({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        });

        if (result.success) {
          toast.success('Password changed successfully!');
          form.reset();
        } else {
          toast.error(result.error || 'Failed to change password');
        }
      } catch (error) {
        toast.error('An error occurred while changing password');
      }
    });
  };

  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change Password</CardTitle>
        <CardDescription>
          Update your password to keep your account secure.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        {...field} 
                        type={showPasswords.current ? 'text' : 'password'}
                        disabled={isPending}
                        placeholder="Enter your current password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => togglePasswordVisibility('current')}
                      >
                        {showPasswords.current ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        {...field} 
                        type={showPasswords.new ? 'text' : 'password'}
                        disabled={isPending}
                        placeholder="Enter your new password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => togglePasswordVisibility('new')}
                      >
                        {showPasswords.new ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm New Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        {...field} 
                        type={showPasswords.confirm ? 'text' : 'password'}
                        disabled={isPending}
                        placeholder="Confirm your new password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => togglePasswordVisibility('confirm')}
                      >
                        {showPasswords.confirm ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Change Password
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

// Plans Management Component
const PlansManagement = () => {
  const { data: session, update } = useSession();
  const [isPending, startTransition] = useTransition();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const currentPlan = session?.user?.plan || 'FREE';

  const handlePlanChange = async (planId: string) => {
    if (planId === currentPlan) {
      toast.info('You are already on this plan');
      return;
    }

    setSelectedPlan(planId);
    startTransition(async () => {
      try {
        const result = await changePlanAction({
          plan: planId as 'FREE' | 'BASIC' | 'PRO' | 'ENTERPRISE'
        });

        if (result.success) {
          toast.success(`Successfully upgraded to ${planId} plan!`);
          await update(); // Update session
        } else {
          toast.error(result.error || 'Failed to change plan');
        }
      } catch (error) {
        toast.error('An error occurred while changing plan');
      } finally {
        setSelectedPlan(null);
      }
    });
  };

  if (!session?.user) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center h-32">
            <SkeletonCard hasImage={false} textLines={3} hasButton={false} />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Plan Display */}
      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
          <CardDescription>
            Your current subscription plan and its features.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {plans.find(p => p.id === currentPlan)?.icon}
              <div>
                <h3 className="text-lg font-semibold">
                  {plans.find(p => p.id === currentPlan)?.name} Plan
                </h3>
                <p className="text-sm text-muted-foreground">
                  ৳{plans.find(p => p.id === currentPlan)?.price}/month
                </p>
              </div>
            </div>
            <Badge variant={currentPlan === 'FREE' ? 'secondary' : 'default'}>
              {currentPlan === 'FREE' ? 'Current' : 'Active'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Available Plans */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Available Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative ${plan.popular ? 'ring-2 ring-primary' : ''} ${
                currentPlan === plan.id ? 'border-primary' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-center space-x-2">
                  {plan.icon}
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                </div>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
                <div className="flex items-baseline space-x-1">
                  <span className="text-3xl font-bold">৳{plan.price}</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-2">
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  className="w-full" 
                  variant={currentPlan === plan.id ? 'outline' : 'default'}
                  disabled={currentPlan === plan.id || isPending}
                  onClick={() => handlePlanChange(plan.id)}
                >
                  {isPending && selectedPlan === plan.id && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {currentPlan === plan.id ? 'Current Plan' : 'Select Plan'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Plan Change Notice */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
            <div>
              <h4 className="font-medium">Plan Changes</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Plan changes take effect immediately. Downgrading will maintain your current features until the end of your billing cycle.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Main Settings Page
const SettingsPage = () => {
  return (
    <DashLayout className="bg-card">
      <header className="space-y-2 mb-6">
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
            <AccountInformationForm />
          </TabsContent>
          <TabsContent value="security" className="mt-6">
            <ChangePasswordForm />
          </TabsContent>
          <TabsContent value="plans" className="mt-6">
            <PlansManagement />
          </TabsContent>
          <TabsContent value="notifications" className="mt-6">
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              <Text>Notification settings will be available soon.</Text>
            </div>
          </TabsContent>
        </Tabs>  
      </div>
    </DashLayout>
  );
};

export default SettingsPage;