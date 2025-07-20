import { NextRequest, NextResponse } from 'next/server';
import { GlobalDashboardService } from '@/app/[locale]/services/globalDashboard';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError
} from '@/app/[locale]/lib/utils';
import { auth } from '@/app/[locale]/lib/auth';

export async function GET(request: NextRequest) {
  try {
    console.log('[Global Dashboard API] Request received');
    
    // Authenticate user
    const session = await auth();
    if (!session?.user?.id) {
      console.log('[Global Dashboard API] Authentication failed - no session');
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    // Temporarily allow all authenticated users (for testing)
    // TODO: Restrict to admin users only in production
    /*
    if (!session.user.is_superuser) {
      console.log('[Global Dashboard API] Access denied - not superuser');
      return createErrorResponse(
        'Access denied. Admin privileges required.',
        RESPONSE_CODE.UNAUTHORIZED,
        403
      );
    }
    */

    console.log('[Global Dashboard API] Authentication successful, fetching global dashboard data');

    // Get global dashboard data
    const dashboardData = await GlobalDashboardService.getGlobalDashboardData();

    console.log('[Global Dashboard API] Global dashboard data fetched successfully:', {
      stats: !!dashboardData.stats,
      chartData: dashboardData.chartData.length,
      topStores: dashboardData.topStores.length,
      orderStatusData: dashboardData.orderStatusData.length
    });

    return createSuccessResponse(
      dashboardData,
      'GLOBAL_DASHBOARD_DATA_FETCHED',
      200,
      'Global dashboard data fetched successfully'
    );

  } catch (error) {
    console.error('[Global Dashboard API] Error:', error);
    return handleApiError(error, 'GET_GLOBAL_DASHBOARD_DATA');
  }
} 