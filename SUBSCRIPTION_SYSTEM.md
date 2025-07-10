# Fast Courier Subscription System

## Overview

The Fast Courier subscription system provides a comprehensive SaaS pricing model with feature-based limits, usage tracking, and subscription management. This system allows you to monetize your courier management platform with different tiers catering to various business sizes.

## Features

### Subscription Plans
- **Free Plan**: Basic features for getting started
- **Basic Plan**: Small business features with moderate limits
- **Pro Plan**: Advanced features for established businesses
- **Enterprise Plan**: Unlimited features for large-scale operations

### Core Features
- ✅ **Feature-based Access Control**: Restrict access to premium features
- ✅ **Usage Tracking**: Monitor orders, customers, and OTPs usage
- ✅ **Limit Enforcement**: Prevent users from exceeding plan limits
- ✅ **Subscription Management**: Easy plan upgrades/downgrades
- ✅ **Usage Analytics**: Visual progress bars and statistics
- ✅ **Middleware Protection**: API and page-level subscription checks

## Database Schema

### Subscription Model
```prisma
model Subscription {
  id                Int       @id @default(autoincrement())
  user_id           Int       @unique
  plan_name         String    @db.VarChar(50)
  status            String    @db.VarChar(50)
  billing_cycle     String    @default("monthly")
  start_date        DateTime  @db.DateTime(0)
  end_date          DateTime?
  last_renewed_at   DateTime?
  next_billing_at   DateTime?
  
  // Feature Limits
  max_stores        Int       @default(1)
  max_orders        Int       @default(100)
  max_customers     Int       @default(1000)
  max_otps          Int       @default(100)
  ai_summary_enabled Boolean   @default(false)
  blacklist_enabled  Boolean   @default(false)
  abandoned_cart_enabled Boolean @default(false)
  courier_integrations String  @default("steadfast")
  
  // Usage Tracking
  current_orders    Int       @default(0)
  current_customers Int       @default(0)
  current_otps      Int       @default(0)
  
  // Payment Information
  stripe_subscription_id String?
  stripe_customer_id     String?
  payment_method_id      String?
  transaction_id         String?
  amount                 Float?
  currency               String  @default("USD")
  
  // Relations
  user                  User     @relation(fields: [user_id], references: [id], onDelete: Cascade)
  
  created_at            DateTime @default(now())
  updated_at            DateTime @default(now())
}
```

## Plan Configuration

### Available Plans
```typescript
// Free Plan
{
  name: 'Free',
  price: 0,
  max_stores: 1,
  max_orders: 50,
  max_customers: 100,
  max_otps: 50,
  ai_summary_enabled: false,
  blacklist_enabled: false,
  abandoned_cart_enabled: false,
  courier_integrations: ['steadfast']
}

// Basic Plan
{
  name: 'Basic',
  price: 29.99,
  max_stores: 3,
  max_orders: 500,
  max_customers: 1000,
  max_otps: 200,
  ai_summary_enabled: true,
  blacklist_enabled: false,
  abandoned_cart_enabled: false,
  courier_integrations: ['steadfast', 'pathao']
}

// Pro Plan
{
  name: 'Pro',
  price: 99.99,
  max_stores: 10,
  max_orders: 5000,
  max_customers: 10000,
  max_otps: 1000,
  ai_summary_enabled: true,
  blacklist_enabled: true,
  abandoned_cart_enabled: true,
  courier_integrations: ['steadfast', 'pathao']
}

// Enterprise Plan
{
  name: 'Enterprise',
  price: 299.99,
  max_stores: -1, // Unlimited
  max_orders: -1, // Unlimited
  max_customers: -1, // Unlimited
  max_otps: -1, // Unlimited
  ai_summary_enabled: true,
  blacklist_enabled: true,
  abandoned_cart_enabled: true,
  courier_integrations: ['steadfast', 'pathao']
}
```

## API Endpoints

### Subscription Management
- `GET /api/subscription` - Get user's subscription data
- `POST /api/subscription` - Create/update subscription
- `GET /api/subscription/plans` - Get available plans

### Usage
```typescript
// Get subscription data
const response = await fetch('/api/subscription');
const { subscription, usage, limits } = await response.json();

// Update subscription
const response = await fetch('/api/subscription', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ planName: 'Pro', status: 'active' })
});
```

## React Hooks

### useSubscription
```typescript
import { useSubscription } from '@/hooks/useSubscription';

function MyComponent() {
  const { 
    subscription, 
    usage, 
    limits, 
    loading, 
    error, 
    updateSubscription 
  } = useSubscription();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>Current Plan: {subscription?.plan_name}</h2>
      <p>Orders: {usage?.current_orders} / {usage?.max_orders}</p>
    </div>
  );
}
```

### useSubscriptionPlans
```typescript
import { useSubscriptionPlans } from '@/hooks/useSubscription';

function PricingComponent() {
  const { plans, loading } = useSubscriptionPlans();

  if (loading) return <div>Loading plans...</div>;

  return (
    <div>
      {plans.map(plan => (
        <div key={plan.name}>
          <h3>{plan.display_name}</h3>
          <p>${plan.price}/{plan.billing_cycle}</p>
        </div>
      ))}
    </div>
  );
}
```

## Components

### SubscriptionDashboard
Displays current subscription status, usage statistics, and feature access.

### PricingPage
Shows all available plans with feature comparison and upgrade options.

## Middleware Usage

### API Route Protection
```typescript
import { SubscriptionMiddleware } from '@/lib/subscription-middleware';

export async function POST(request: NextRequest) {
  // Check if user has active subscription
  const check = await SubscriptionMiddleware.apiMiddleware(request, {
    requireActive: true
  });

  if (!check.success) {
    return SubscriptionMiddleware.createSubscriptionErrorResponse(check.error!);
  }

  // Continue with API logic
}
```

### Feature Protection
```typescript
// Check for specific feature access
const check = await SubscriptionMiddleware.apiMiddleware(request, {
  requireFeature: 'ai_summary'
});

// Check for limit availability
const check = await SubscriptionMiddleware.apiMiddleware(request, {
  requireLimit: 'orders'
});
```

### Page Route Protection
```typescript
import { SubscriptionMiddleware } from '@/lib/subscription-middleware';

export async function middleware(request: NextRequest) {
  return await SubscriptionMiddleware.pageMiddleware(request, {
    requireActive: true,
    redirectTo: '/pricing'
  });
}
```

## Usage Tracking

### Automatic Usage Increment
```typescript
import { SubscriptionService } from '@/services/subscription';

// When creating an order
await SubscriptionService.incrementUsage(userId, 'orders');

// When creating a customer
await SubscriptionService.incrementUsage(userId, 'customers');

// When sending OTP
await SubscriptionService.incrementUsage(userId, 'otps');
```

### Monthly Reset
```typescript
// Run this monthly via cron job
await SubscriptionService.resetMonthlyUsage();
```

## Integration with Existing Services

### Order Service Integration
```typescript
// In OrderService.createOrder
const limits = await SubscriptionService.checkSubscriptionLimits(userId);
if (!limits.can_create_order) {
  throw new Error('Order limit reached for this billing cycle');
}

// Create order
const order = await db.orders.create({ data: orderData });

// Increment usage
await SubscriptionService.incrementUsage(userId, 'orders');
```

### Store Service Integration
```typescript
// In StoreService.createStore
const limits = await SubscriptionService.checkSubscriptionLimits(userId);
if (!limits.can_create_store) {
  throw new Error('Store limit reached for your plan');
}

// Create store
const store = await db.stores.create({ data: storeData });
```

## Setup Instructions

### 1. Database Migration
```bash
# Generate Prisma client with new schema
npx prisma generate

# Run migration
npx prisma migrate dev --name add_subscription_model
```

### 2. Create Default Subscriptions
```typescript
// Run this script to create default subscriptions for existing users
import { SubscriptionService } from '@/services/subscription';
import { db } from '@/lib/db';

const users = await db.user.findMany({
  where: { subscription: null }
});

for (const user of users) {
  await SubscriptionService.createOrUpdateSubscription(user.id, 'Free');
}
```

### 3. Add Navigation Links
```typescript
// Add to your navigation menu
{
  name: 'Subscription',
  href: '/dashboard/subscription',
  icon: IconCrown
},
{
  name: 'Pricing',
  href: '/dashboard/pricing',
  icon: IconPackage
}
```

### 4. Protect Premium Features
```typescript
// Example: Protect AI summary feature
const hasAccess = await SubscriptionService.hasFeatureAccess(userId, 'ai_summary');
if (!hasAccess) {
  return { error: 'AI summary requires Pro plan or higher' };
}
```

## Monitoring and Analytics

### Usage Alerts
```typescript
// Check usage and send alerts
const usage = await SubscriptionService.getSubscriptionUsage(userId);

if (usage.orders_percentage >= 80) {
  // Send warning email
  await sendUsageAlert(userId, 'orders', usage.orders_percentage);
}
```

### Subscription Analytics
```typescript
// Get subscription statistics
const stats = await db.subscription.groupBy({
  by: ['plan_name', 'status'],
  _count: true
});
```

## Future Enhancements

### Payment Integration
- Stripe integration for recurring billing
- Payment method management
- Invoice generation
- Prorated upgrades/downgrades

### Advanced Features
- Usage-based billing
- Custom plan creation
- Team/workspace subscriptions
- White-label options

### Analytics
- Revenue tracking
- Churn analysis
- Usage patterns
- Feature adoption metrics

## Troubleshooting

### Common Issues

1. **Prisma Client Errors**: Run `npx prisma generate` after schema changes
2. **Missing Subscriptions**: Create default subscriptions for existing users
3. **Usage Not Tracking**: Ensure `incrementUsage` is called after successful operations
4. **Feature Access Denied**: Check subscription status and feature flags

### Debug Mode
```typescript
// Enable debug logging
console.log('[Subscription] User ID:', userId);
console.log('[Subscription] Limits:', limits);
console.log('[Subscription] Usage:', usage);
```

## Support

For issues or questions about the subscription system:
1. Check the logs for error messages
2. Verify subscription data in the database
3. Test with different user accounts and plans
4. Review the middleware configuration

---

This subscription system provides a solid foundation for monetizing your Fast Courier platform while maintaining flexibility for future enhancements. 