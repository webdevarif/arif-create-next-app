import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/[locale]/lib/auth';
import { SubscriptionService } from '@/app/[locale]/services/subscription';

export interface SubscriptionCheckOptions {
  requireActive?: boolean;
  requireFeature?: string;
  requireLimit?: 'stores' | 'orders' | 'customers' | 'otps';
  redirectTo?: string;
}

export class SubscriptionMiddleware {
  /**
   * Check if user has active subscription
   */
  static async hasActiveSubscription(userId: number): Promise<boolean> {
    try {
      const subscription = await SubscriptionService.getUserSubscription(userId);
      return subscription?.status === 'active';
    } catch (error) {
      console.error('[SubscriptionMiddleware] Error checking active subscription:', error);
      return false;
    }
  }

  /**
   * Check if user has access to a specific feature
   */
  static async hasFeatureAccess(userId: number, feature: string): Promise<boolean> {
    try {
      return await SubscriptionService.hasFeatureAccess(userId, feature);
    } catch (error) {
      console.error('[SubscriptionMiddleware] Error checking feature access:', error);
      return false;
    }
  }

  /**
   * Check if user can perform an action based on limits
   */
  static async canPerformAction(userId: number, action: 'create_store' | 'create_order' | 'create_customer' | 'send_otp'): Promise<boolean> {
    try {
      const limits = await SubscriptionService.checkSubscriptionLimits(userId);
      
      switch (action) {
        case 'create_store':
          return limits.can_create_store;
        case 'create_order':
          return limits.can_create_order;
        case 'create_customer':
          return limits.can_create_customer;
        case 'send_otp':
          return limits.can_send_otp;
        default:
          return false;
      }
    } catch (error) {
      console.error('[SubscriptionMiddleware] Error checking action limits:', error);
      return false;
    }
  }

  /**
   * Middleware function for API routes
   */
  static async apiMiddleware(
    request: NextRequest,
    options: SubscriptionCheckOptions = {}
  ): Promise<{ success: boolean; user?: any; subscription?: any; error?: string }> {
    try {
      const session = await auth();
      if (!session?.user?.id) {
        return {
          success: false,
          error: 'Authentication required'
        };
      }

      const userId = Number(session.user.id);

      // Check if active subscription is required
      if (options.requireActive) {
        const hasActive = await this.hasActiveSubscription(userId);
        if (!hasActive) {
          return {
            success: false,
            error: 'Active subscription required'
          };
        }
      }

      // Check if specific feature is required
      if (options.requireFeature) {
        const hasFeature = await this.hasFeatureAccess(userId, options.requireFeature);
        if (!hasFeature) {
          return {
            success: false,
            error: `Feature '${options.requireFeature}' not available in your plan`
          };
        }
      }

      // Check if specific limit is required
      if (options.requireLimit) {
        const actionMap = {
          stores: 'create_store' as const,
          orders: 'create_order' as const,
          customers: 'create_customer' as const,
          otps: 'send_otp' as const
        };

        const canPerform = await this.canPerformAction(userId, actionMap[options.requireLimit]);
        if (!canPerform) {
          return {
            success: false,
            error: `Limit reached for ${options.requireLimit}`
          };
        }
      }

      const subscription = await SubscriptionService.getUserSubscription(userId);

      return {
        success: true,
        user: session.user,
        subscription
      };
    } catch (error) {
      console.error('[SubscriptionMiddleware] API middleware error:', error);
      return {
        success: false,
        error: 'Internal server error'
      };
    }
  }

  /**
   * Middleware function for page routes
   */
  static async pageMiddleware(
    request: NextRequest,
    options: SubscriptionCheckOptions = {}
  ): Promise<NextResponse | null> {
    try {
      const session = await auth();
      if (!session?.user?.id) {
        return NextResponse.redirect(new URL('/login', request.url));
      }

      const userId = Number(session.user.id);

      // Check if active subscription is required
      if (options.requireActive) {
        const hasActive = await this.hasActiveSubscription(userId);
        if (!hasActive) {
          const redirectUrl = options.redirectTo || '/subscription';
          return NextResponse.redirect(new URL(redirectUrl, request.url));
        }
      }

      // Check if specific feature is required
      if (options.requireFeature) {
        const hasFeature = await this.hasFeatureAccess(userId, options.requireFeature);
        if (!hasFeature) {
          const redirectUrl = options.redirectTo || '/subscription';
          return NextResponse.redirect(new URL(redirectUrl, request.url));
        }
      }

      return null; // Continue to the page
    } catch (error) {
      console.error('[SubscriptionMiddleware] Page middleware error:', error);
      return NextResponse.redirect(new URL('/error', request.url));
    }
  }

  /**
   * Helper function to create API response for subscription errors
   */
  static createSubscriptionErrorResponse(error: string, status: number = 403) {
    return new NextResponse(
      JSON.stringify({
        success: false,
        error: error,
        code: 'SUBSCRIPTION_REQUIRED'
      }),
      {
        status,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

// Convenience functions for common checks
export const requireActiveSubscription = (options: Omit<SubscriptionCheckOptions, 'requireActive'> = {}) => {
  return (request: NextRequest) => SubscriptionMiddleware.apiMiddleware(request, { ...options, requireActive: true });
};

export const requireFeature = (feature: string, options: Omit<SubscriptionCheckOptions, 'requireFeature'> = {}) => {
  return (request: NextRequest) => SubscriptionMiddleware.apiMiddleware(request, { ...options, requireFeature: feature });
};

export const requireLimit = (limit: 'stores' | 'orders' | 'customers' | 'otps', options: Omit<SubscriptionCheckOptions, 'requireLimit'> = {}) => {
  return (request: NextRequest) => SubscriptionMiddleware.apiMiddleware(request, { ...options, requireLimit: limit });
}; 