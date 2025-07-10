import { Metadata } from 'next';
import { PricingPage } from '@/components/subscription/PricingPage';

export const metadata: Metadata = {
  title: 'Pricing Plans | Fast Courier',
  description: 'Choose the perfect plan for your courier management needs',
};

export default function PricingPageRoute() {
  return <PricingPage />;
} 