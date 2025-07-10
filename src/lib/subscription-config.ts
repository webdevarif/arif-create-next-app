import { SubscriptionPlan } from '@/types/core';

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    name: 'Free',
    display_name: 'Free',
    description: 'Perfect for getting started with basic courier management',
    price: 0,
    currency: 'USD',
    billing_cycle: 'monthly',
    
    // Feature Limits
    max_stores: 1,
    max_orders: 50,
    max_customers: 100,
    max_otps: 50,
    ai_summary_enabled: false,
    blacklist_enabled: false,
    abandoned_cart_enabled: false,
    courier_integrations: ['steadfast'],
    
    // Features
    features: [
      '1 Store',
      '50 Orders per month',
      '100 Customers',
      '50 OTPs per month',
      'Basic Steadfast Integration',
      'Email Support'
    ]
  },
  {
    name: 'Basic',
    display_name: 'Basic',
    description: 'Great for small businesses with growing order volumes',
    price: 29.99,
    currency: 'USD',
    billing_cycle: 'monthly',
    
    // Feature Limits
    max_stores: 3,
    max_orders: 500,
    max_customers: 1000,
    max_otps: 200,
    ai_summary_enabled: true,
    blacklist_enabled: false,
    abandoned_cart_enabled: false,
    courier_integrations: ['steadfast', 'pathao'],
    
    // Features
    features: [
      '3 Stores',
      '500 Orders per month',
      '1,000 Customers',
      '200 OTPs per month',
      'AI Risk Assessment',
      'Steadfast & Pathao Integration',
      'Priority Email Support'
    ]
  },
  {
    name: 'Pro',
    display_name: 'Pro',
    description: 'Advanced features for established businesses',
    price: 99.99,
    currency: 'USD',
    billing_cycle: 'monthly',
    
    // Feature Limits
    max_stores: 10,
    max_orders: 5000,
    max_customers: 10000,
    max_otps: 1000,
    ai_summary_enabled: true,
    blacklist_enabled: true,
    abandoned_cart_enabled: true,
    courier_integrations: ['steadfast', 'pathao'],
    
    // Features
    features: [
      '10 Stores',
      '5,000 Orders per month',
      '10,000 Customers',
      '1,000 OTPs per month',
      'AI Risk Assessment',
      'Customer Blacklist Management',
      'Abandoned Cart Recovery',
      'All Courier Integrations',
      'Priority Support',
      'Advanced Analytics'
    ],
    popular: true
  },
  {
    name: 'Enterprise',
    display_name: 'Enterprise',
    description: 'Unlimited features for large-scale operations',
    price: 299.99,
    currency: 'USD',
    billing_cycle: 'monthly',
    
    // Feature Limits
    max_stores: -1, // Unlimited
    max_orders: -1, // Unlimited
    max_customers: -1, // Unlimited
    max_otps: -1, // Unlimited
    ai_summary_enabled: true,
    blacklist_enabled: true,
    abandoned_cart_enabled: true,
    courier_integrations: ['steadfast', 'pathao'],
    
    // Features
    features: [
      'Unlimited Stores',
      'Unlimited Orders',
      'Unlimited Customers',
      'Unlimited OTPs',
      'AI Risk Assessment',
      'Customer Blacklist Management',
      'Abandoned Cart Recovery',
      'All Courier Integrations',
      'Dedicated Support',
      'Advanced Analytics',
      'Custom Integrations',
      'SLA Guarantee'
    ]
  }
];

export const getPlanByName = (planName: string): SubscriptionPlan | undefined => {
  return SUBSCRIPTION_PLANS.find(plan => plan.name === planName);
};

export const getDefaultPlan = (): SubscriptionPlan => {
  return SUBSCRIPTION_PLANS[0]; // Free plan
};

export const isUnlimited = (value: number): boolean => {
  return value === -1;
};

export const formatLimit = (value: number): string => {
  if (isUnlimited(value)) {
    return 'Unlimited';
  }
  return value.toLocaleString();
};

export const calculateUsagePercentage = (current: number, max: number): number => {
  if (isUnlimited(max)) {
    return 0; // No percentage for unlimited
  }
  if (max === 0) {
    return 100;
  }
  return Math.round((current / max) * 100);
}; 