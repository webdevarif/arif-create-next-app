import { SubscriptionPlan } from '@/types/core';

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    name: 'FREE',
    display_name: 'ফ্রী প্ল্যান',
    description: 'মৌলিক কুরিয়ার ব্যবস্থাপনার জন্য আদর্শ',
    price: 0,
    currency: '৳',
    billing_cycle: 'মাসিক',
    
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
      {
        title: '1 স্টোর',
        is_available: true
      },
      {
        title: '50 অর্ডার/মাস',
        is_available: true
      },
      {
        title: '100 কাস্টমার',
        is_available: true
      },
      {
        title: '50 ওটিপি/মাস',
        is_available: true
      },
      {
        title: 'বেসিক স্টিডফাস্ট ইন্টিগ্রেশন',
        is_available: true
      },
      {
        title: 'এআই ঝুঁকি বিশ্লেষণ',
        is_available: false
      },
      {
        title: 'ব্ল্যাকলিস্ট ম্যানেজমেন্ট',
        is_available: false
      },
      {
        title: 'ইমেইল সাপোর্ট',
        is_available: false
      },
      {
        title: 'ইমেইল সাপোর্ট',
        is_available: false
      },
    ]
  },
  {
    name: 'বেসিক প্ল্যান',
    display_name: 'বেসিক প্ল্যান',
    description: 'বৃদ্ধিশীল অর্ডার ভলিউম সহ ছোট ব্যবসার জন্য আদর্শ',
    price: 1500,
    currency: '৳',
    billing_cycle: 'মাসিক',
    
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
      {
        title: '3 স্টোর',
        is_available: true
      },
      {
        title: '500 অর্ডার/মাস',
        is_available: true
      },
      {
        title: '1,000 কাস্টমার',
        is_available: true
      },
      {
        title: '200 ওটিপি/মাস',
        is_available: true
      },
      {
        title: 'এআই ঝুঁকি বিশ্লেষণ',
        is_available: true
      },
      {
        title: 'স্টিডফাস্ট & পাঠাও ইন্টিগ্রেশন',
        is_available: true
      },
      
    ]
  },
  {
    name: 'প্রো প্ল্যান',
    display_name: 'প্রো প্ল্যান',
    description: 'প্রতিষ্ঠিত ব্যবসার জন্য উন্নত ফিচার',
    price: 2600,
    currency: '৳',
    billing_cycle: 'মাসিক',
    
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
      {
        title: '10 স্টোর',
        is_available: true
      },
      {
        title: '5,000 অর্ডার/মাস',
        is_available: true
      },
      {
        title: '1,000 ওটিপি/মাস',
        is_available: true
      },
      {
        title: 'এআই ঝুঁকি বিশ্লেষণ',
        is_available: true
      },
      {
        title: 'কাস্টমার ব্ল্যাকলিস্ট ব্যবস্থাপনা',
        is_available: true
      },
      {
        title: 'সব কুরিয়ার ইন্টিগ্রেশন',
        is_available: true
      },
      {
        title: 'অগ্রাধিকার ইমেইল সাপোর্ট',
        is_available: true
      },
    ],
    popular: true
  },
  {
    name: 'এন্টারপ্রাইজ প্ল্যান',
    display_name: 'এন্টারপ্রাইজ প্ল্যান',
    description: 'বৃহৎ আকারের অপারেশনের জন্য সীমাহীন ফিচার',
    price: 7000,
    currency: '৳',
    billing_cycle: 'মাসিক',
    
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
      {
        title: 'অসীম স্টোর',
        is_available: true
      },
      {
        title: 'অসীম অর্ডার',
        is_available: true
      },
      {
        title: 'অসীম কাস্টমার',
        is_available: true
      },
      {
        title: 'অসীম ওটিপি',
        is_available: true
      },
      {
        title: 'এআই ঝুঁকি বিশ্লেষণ',
        is_available: true
      },
      {
        title: 'সব কুরিয়ার ইন্টিগ্রেশন',
        is_available: true
      },
      {
        title: 'ডিজিটাল সাপোর্ট',
        is_available: true
      },
      {
        title: 'উন্নত বিশ্লেষণ',
        is_available: true
      },
      {
        title: 'কাস্টম ইন্টিগ্রেশন',
        is_available: true
      },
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