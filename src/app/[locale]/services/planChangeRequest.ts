import { db } from '@/app/[locale]/lib/db';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { NotificationService } from '@/app/[locale]/services/notifications';
import { DASHBOARD_ROUTES } from '../lib/routes';

export interface PlanChangeRequestData {
  userId: number;
  currentPlan: string;
  requestedPlan: string;
  requestType: 'upgrade' | 'downgrade';
  reason?: string;
  additionalNotes?: string;
}

export interface PlanChangeRequestResult {
  success: boolean;
  data?: any;
  error?: string;
  code?: string;
}

export interface AdminProcessRequestData {
  requestId: number;
  adminId: number;
  status: 'approved' | 'rejected';
  adminNotes?: string;
  paymentStatus?: string;
  paymentAmount?: number;
  paymentMethod?: string;
  transactionId?: string;
}

export class PlanChangeRequestService {
  /**
   * Create a new plan change request
   */
  static async createRequest(data: PlanChangeRequestData & { language: 'en' | 'bn' }): Promise<PlanChangeRequestResult> {
    try {
      // Check if user already has a pending request
      const existingRequest = await db.planChangeRequest.findFirst({
        where: {
          user_id: data.userId,
          status: 'pending',
        },
      });

      if (existingRequest) {
        return {
          success: false,
          error: 'You already have a pending plan change request',
          code: RESPONSE_CODE.PLAN_REQUEST_ALREADY_EXISTS,
        };
      }

      // Create the request
      const request = await db.planChangeRequest.create({
        data: {
          user_id: data.userId,
          current_plan: data.currentPlan,
          requested_plan: data.requestedPlan,
          request_type: data.requestType,
          reason: data.reason,
          additional_notes: data.additionalNotes,
          status: 'pending',
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              username: true,
            },
          },
        },
      });


      // Notify all admins (AI-powered with provided or detected language)
      const admins = await db.user.findMany({ where: { role: 'admin', is_active: true } });
      const adminNotifications = await Promise.all(
        admins.map(async (admin: any) => {
          return NotificationService.createNotification(
            admin.id,
            'plan_request',
            'Plan Change Request',
            'A user has requested a plan change.',
            {
              data: {
                userName: request.user?.name || request.user?.username || request.user?.email,
                requestedPlan: request.requested_plan,
                requestType: request.request_type,
                status: request.status,
                reason: request.reason,
              },
              entity_type: 'plan_request',
              entity_id: request.id,
              priority: 'high',
              category: 'subscription',
              link: '/management?tab=plan-requests',
              language: data.language,
              useAI: true,
            }
          );
        })
      );
      await Promise.all(adminNotifications);

      return {
        success: true,
        data: request,
        code: RESPONSE_CODE.PLAN_REQUEST_CREATED_SUCCESS,
      };
    } catch (error) {
      console.error('[PlanChangeRequestService] Error creating request:', error);
      return {
        success: false,
        error: 'Failed to create plan change request',
        code: RESPONSE_CODE.PLAN_REQUEST_CREATED_FAILED,
      };
    }
  }

  /**
   * Get all plan change requests (for admin)
   */
  static async getAllRequests(filters?: {
    status?: string;
    requestType?: string;
    page?: number;
    limit?: number;
  }): Promise<PlanChangeRequestResult> {
    try {
      const page = filters?.page || 1;
      const limit = filters?.limit || 10;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (filters?.status) where.status = filters.status;
      if (filters?.requestType) where.request_type = filters.requestType;

      const [requests, total] = await Promise.all([
        db.planChangeRequest.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                username: true,
                phone: true
              }
            },
            admin: {
              select: {
                id: true,
                name: true,
                username: true
              }
            }
          },
          orderBy: {
            created_at: 'desc'
          },
          skip,
          take: limit
        }),
        db.planChangeRequest.count({ where })
      ]);

      // Convert Date objects to ISO strings for Redux serialization
      const serializedRequests = requests.map((request: any) => ({
        ...request,
        created_at: request.created_at.toISOString(),
        updated_at: request.updated_at.toISOString(),
        processed_at: request.processed_at?.toISOString() || null
      }));

      return {
        success: true,
        data: {
          requests: serializedRequests,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
          }
        },
        code: RESPONSE_CODE.PLAN_REQUEST_FETCHED_SUCCESS
      };
    } catch (error) {
      console.error('[PlanChangeRequestService] Error fetching requests:', error);
      return {
        success: false,
        error: 'Failed to fetch plan change requests',
        code: RESPONSE_CODE.PLAN_REQUEST_FETCHED_FAILED
      };
    }
  }

  /**
   * Get user's plan change requests
   */
  static async getUserRequests(userId: number): Promise<PlanChangeRequestResult> {
    try {
      const requests = await db.planChangeRequest.findMany({
        where: {
          user_id: userId
        },
        include: {
          admin: {
            select: {
              id: true,
              name: true,
              username: true
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      });

      return {
        success: true,
        data: requests,
        code: RESPONSE_CODE.PLAN_REQUEST_FETCHED_SUCCESS
      };
    } catch (error) {
      console.error('[PlanChangeRequestService] Error fetching user requests:', error);
      return {
        success: false,
        error: 'Failed to fetch your plan change requests',
        code: RESPONSE_CODE.PLAN_REQUEST_FETCHED_FAILED
      };
    }
  }

  /**
   * Get a specific plan change request
   */
  static async getRequest(requestId: number): Promise<PlanChangeRequestResult> {
    try {
      const request = await db.planChangeRequest.findUnique({
        where: {
          id: requestId
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              username: true,
              phone: true
            }
          },
          admin: {
            select: {
              id: true,
              name: true,
              username: true
            }
          }
        }
      });

      if (!request) {
        return {
          success: false,
          error: 'Plan change request not found',
          code: RESPONSE_CODE.PLAN_REQUEST_NOT_FOUND
        };
      }

      return {
        success: true,
        data: request,
        code: RESPONSE_CODE.PLAN_REQUEST_FETCHED_SUCCESS
      };
    } catch (error) {
      console.error('[PlanChangeRequestService] Error fetching request:', error);
      return {
        success: false,
        error: 'Failed to fetch plan change request',
        code: RESPONSE_CODE.PLAN_REQUEST_FETCHED_FAILED
      };
    }
  }

  /**
   * Process a plan change request (admin only)
   */
  static async processRequest(data: AdminProcessRequestData & { language: 'en' | 'bn' }): Promise<PlanChangeRequestResult> {
    try {
      // Get the request
      const request = await db.planChangeRequest.findUnique({
        where: {
          id: data.requestId
        },
        include: {
          user: true
        }
      });

      if (!request) {
        return {
          success: false,
          error: 'Plan change request not found',
          code: RESPONSE_CODE.PLAN_REQUEST_NOT_FOUND
        };
      }

      if (request.status !== 'pending') {
        return {
          success: false,
          error: 'Request has already been processed',
          code: RESPONSE_CODE.PLAN_REQUEST_ALREADY_PROCESSED
        };
      }

      // Update the request
      const updatedRequest = await db.planChangeRequest.update({
        where: {
          id: data.requestId
        },
        data: {
          status: data.status,
          admin_id: data.adminId,
          admin_notes: data.adminNotes,
          processed_at: new Date(),
          payment_status: data.paymentStatus,
          payment_amount: data.paymentAmount,
          payment_method: data.paymentMethod,
          currency: 'BDT', // Always use 'BDT'
          updated_at: new Date()
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              username: true,
            }
          },
          admin: {
            select: {
              id: true,
              name: true,
              username: true
            }
          }
        }
      });

      // Use the provided language from the request
      const userLanguage = data.language;

      // If approved or rejected, notify the user (with provided or detected language)
      if (data.status === 'approved' || data.status === 'rejected') {
        await NotificationService.createNotification(
          request.user_id,
          'plan_request',
          'Plan Request ' + (data.status === 'approved' ? 'Approved' : 'Rejected'),
          `Your plan change request to ${request.requested_plan} was ${data.status}.` +
            (data.adminNotes ? `\n\nAdmin notes: ${data.adminNotes}` : ''),
          {
            data: {
              currentPlan: request.current_plan,
              requestedPlan: request.requested_plan,
              requestType: request.request_type,
              status: data.status,
              adminNotes: data.adminNotes,
            },
            entity_type: 'plan_request',
            entity_id: request.id,
            priority: data.status === 'approved' ? 'high' : 'normal',
            category: 'subscription',
            link: DASHBOARD_ROUTES.SETTINGS.url as string,
            language: userLanguage,
            useAI: true
          }
        );
      }

      // If approved, update user's plan
      if (data.status === 'approved') {
        await db.user.update({
          where: {
            id: request.user_id
          },
          data: {
            plan: request.requested_plan,
            updated_at: new Date()
          }
        });

        // Update subscription
        const { SubscriptionService } = await import('./subscription');
        const subscriptionStatus = request.request_type === 'upgrade' ? 'inactive' : 'active';
        const nextBillingAt = request.request_type === 'upgrade' ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        
        await SubscriptionService.createOrUpdateSubscription(
          request.user_id,
          request.requested_plan,
          subscriptionStatus,
          nextBillingAt
        );
      }

      return {
        success: true,
        data: updatedRequest,
        code: RESPONSE_CODE.PLAN_REQUEST_PROCESSED_SUCCESS
      };
    } catch (error) {
      console.error('[PlanChangeRequestService] Error processing request:', error);
      return {
        success: false,
        error: 'Failed to process plan change request',
        code: RESPONSE_CODE.PLAN_REQUEST_PROCESSED_FAILED
      };
    }
  }

  /**
   * Cancel a plan change request (user only)
   */
  static async cancelRequest(requestId: number, userId: number): Promise<PlanChangeRequestResult> {
    try {
      const request = await db.planChangeRequest.findFirst({
        where: {
          id: requestId,
          user_id: userId
        }
      });

      if (!request) {
        return {
          success: false,
          error: 'Plan change request not found',
          code: RESPONSE_CODE.PLAN_REQUEST_NOT_FOUND
        };
      }

      if (request.status !== 'pending') {
        return {
          success: false,
          error: 'Cannot cancel a processed request',
          code: RESPONSE_CODE.PLAN_REQUEST_CANNOT_CANCEL
        };
      }

      const updatedRequest = await db.planChangeRequest.update({
        where: {
          id: requestId
        },
        data: {
          status: 'cancelled',
          updated_at: new Date()
        }
      });

      return {
        success: true,
        data: updatedRequest,
        code: RESPONSE_CODE.PLAN_REQUEST_CANCELLED_SUCCESS
      };
    } catch (error) {
      console.error('[PlanChangeRequestService] Error cancelling request:', error);
      return {
        success: false,
        error: 'Failed to cancel plan change request',
        code: RESPONSE_CODE.PLAN_REQUEST_CANCELLED_FAILED
      };
    }
  }

  /**
   * Get request statistics (for admin dashboard)
   */
  static async getRequestStats(): Promise<PlanChangeRequestResult> {
    try {
      const [
        totalRequests,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        upgradeRequests,
        downgradeRequests
      ] = await Promise.all([
        db.planChangeRequest.count(),
        db.planChangeRequest.count({ where: { status: 'pending' } }),
        db.planChangeRequest.count({ where: { status: 'approved' } }),
        db.planChangeRequest.count({ where: { status: 'rejected' } }),
        db.planChangeRequest.count({ where: { request_type: 'upgrade' } }),
        db.planChangeRequest.count({ where: { request_type: 'downgrade' } })
      ]);

      return {
        success: true,
        data: {
          total: totalRequests,
          pending: pendingRequests,
          approved: approvedRequests,
          rejected: rejectedRequests,
          upgrades: upgradeRequests,
          downgrades: downgradeRequests
        },
        code: RESPONSE_CODE.PLAN_REQUEST_STATS_FETCHED_SUCCESS
      };
    } catch (error) {
      console.error('[PlanChangeRequestService] Error fetching stats:', error);
      return {
        success: false,
        error: 'Failed to fetch request statistics',
        code: RESPONSE_CODE.PLAN_REQUEST_STATS_FETCHED_FAILED
      };
    }
  }
} 