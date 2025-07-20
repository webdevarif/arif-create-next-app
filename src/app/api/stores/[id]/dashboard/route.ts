import { NextRequest, NextResponse } from 'next/server';
import { StoreService } from '@/app/[locale]/services/main';
import { StoreDashboardService } from '@/app/[locale]/services/storeDashboard';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError
} from '@/app/[locale]/lib/utils';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log('[Dashboard API] Request received for store ID:', params.id);
    
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      console.log('[Dashboard API] Invalid store ID:', params.id);
      return createErrorResponse(
        'Invalid store ID',
        RESPONSE_CODE.STORE_INVALID_ID,
        400
      );
    }

    console.log('[Dashboard API] Authenticating request for store ID:', storeId);
    
    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      console.log('[Dashboard API] Authentication failed');
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    console.log('[Dashboard API] Authentication successful, fetching dashboard data');

    // Get dashboard data
    const dashboardData = await StoreDashboardService.getDashboardData(storeId);

    console.log('[Dashboard API] Dashboard data fetched successfully:', {
      stats: !!dashboardData.stats,
      chartData: dashboardData.chartData.length,
      orderStatusData: dashboardData.orderStatusData.length
    });

    return createSuccessResponse(
      dashboardData,
      'DASHBOARD_DATA_FETCHED',
      200,
      'Dashboard data fetched successfully'
    );

  } catch (error) {
    console.error('[Dashboard API] Error:', error);
    return handleApiError(error, 'GET_DASHBOARD_DATA');
  }
} 