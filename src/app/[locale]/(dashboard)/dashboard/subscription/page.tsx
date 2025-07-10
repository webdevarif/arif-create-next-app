import { Metadata } from 'next';
import { SubscriptionDashboard } from '@/components/subscription/SubscriptionDashboard';

export const metadata: Metadata = {
  title: 'Subscription Management | Fast Courier',
  description: 'Manage your subscription, view usage, and upgrade your plan',
};

export default function SubscriptionPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Subscription Management</h1>
        <p className="text-gray-600">
          Manage your subscription, track usage, and upgrade your plan to unlock more features.
        </p>
      </div>
      
      <SubscriptionDashboard />
    </div>
  );
} 