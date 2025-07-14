import { NextRequest } from 'next/server';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { createSuccessResponse } from '@/app/[locale]/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const plans = await SubscriptionService.getAvailablePlans();
    
    return createSuccessResponse(
      plans,
      'Available plans retrieved successfully'
    );
  } catch (error) {
    console.error('[Plans API] Error:', error);
    return createSuccessResponse(
      [],
      'Failed to retrieve plans'
    );
  }
} 