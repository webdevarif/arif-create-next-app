import { NextRequest, NextResponse } from 'next/server';
import { AIChatService } from '@/app/[locale]/services/aiChat';
import { StoreService } from '@/app/[locale]/services/main';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
} from '@/app/[locale]/lib/utils';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';

// Helper function to get client IP address
function getClientIP(request: NextRequest): string | undefined {
  // Try different headers for IP address
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const cfConnectingIP = request.headers.get('cf-connecting-ip');
  
  console.log('[API] IP Headers:', { forwarded, realIP, cfConnectingIP });
  
  if (forwarded) {
    const ip = forwarded.split(',')[0].trim();
    console.log('[API] Using forwarded IP:', ip);
    return ip;
  }
  if (realIP) {
    console.log('[API] Using real IP:', realIP);
    return realIP;
  }
  if (cfConnectingIP) {
    console.log('[API] Using Cloudflare IP:', cfConnectingIP);
    return cfConnectingIP;
  }
  
  console.log('[API] No IP found in headers');
  return undefined;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse(
        'Invalid store ID',
        'STORE_INVALID_ID',
        400
      );
    }

    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse(
        'Authentication required',
        'AUTHENTICATION_REQUIRED',
        401
      );
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    const userId = searchParams.get('userId') ? parseInt(searchParams.get('userId')!, 10) : undefined;
    const guestId = searchParams.get('guestId') || undefined;
    const phone = searchParams.get('phone') || undefined;
    
    // Get client IP for guest identification
    const clientIP = getClientIP(request);

    // Get or create chat session
    const session = await AIChatService.getOrCreateSession(
      storeId,
      sessionId || undefined,
      userId,
      guestId,
      phone,
      clientIP
    );

    return createSuccessResponse({
      session,
      message: 'Chat session retrieved successfully',
    });
  } catch (error) {
    return handleApiError(error, 'Failed to get chat session');
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse(
        'Invalid store ID',
        'STORE_INVALID_ID',
        400
      );
    }

    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse(
        'Authentication required',
        'AUTHENTICATION_REQUIRED',
        401
      );
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      return createErrorResponse('Invalid JSON in request body', 'VALIDATION_ERROR', 400);
    }

    const {
      message,
      sessionId,
      userId,
      guestId,
      phone,
      action = 'chat', // 'chat' or 'create_order'
      orderData,
    } = body;

    if (!message && action === 'chat') {
      return createErrorResponse('Message is required', 'VALIDATION_ERROR', 400);
    }

    if (action === 'create_order' && !orderData) {
      return createErrorResponse('Order data is required for order creation', 'VALIDATION_ERROR', 400);
    }

    // Get client IP for guest identification
    const clientIP = getClientIP(request);
    console.log('[API] Client IP for POST:', clientIP);

    // Get or create session
    const session = await AIChatService.getOrCreateSession(
      storeId,
      sessionId,
      userId,
      guestId,
      phone,
      clientIP
    );
    console.log('[API] Session created/retrieved:', session.session_id);

    if (action === 'create_order') {
      // Create order from chat
      const orderResult = await AIChatService.createOrderFromChat(
        session.session_id,
        storeId,
        orderData,
        userId,
        guestId
      );

      if (!orderResult.success) {
        return createErrorResponse(
          orderResult.message,
          'ORDER_CREATION_FAILED',
          400
        );
      }

      return createSuccessResponse({
        session_id: session.session_id,
        order_id: orderResult.orderId,
        message: orderResult.message,
        success: true,
      });
    }

    // Generate AI response
    console.log('[API] Generating AI response for session:', session.session_id);
    const aiResult = await AIChatService.generateResponse(
      session.session_id,
      storeId,
      message,
      userId,
      guestId,
      phone,
      clientIP
    );
    console.log('[API] AI response generated:', aiResult.response.substring(0, 50) + '...');
    console.log('[API] Should create order:', aiResult.shouldCreateOrder);
    console.log('[API] Order data:', aiResult.orderData);

    // Get updated session with new messages
    console.log('[API] Getting updated session with new messages');
    const updatedSession = await AIChatService.getOrCreateSession(
      storeId,
      session.session_id,
      userId,
      guestId,
      phone,
      clientIP
    );
    console.log('[API] Updated session messages count:', updatedSession.messages.length);

    return createSuccessResponse({
      session: updatedSession,
      response: aiResult.response,
      shouldCreateOrder: aiResult.shouldCreateOrder,
      orderData: aiResult.orderData,
      message: 'Chat message processed successfully',
    });
  } catch (error) {
    return handleApiError(error, 'Failed to process chat message');
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse(
        'Invalid store ID',
        'STORE_INVALID_ID',
        400
      );
    }

    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse(
        'Authentication required',
        'AUTHENTICATION_REQUIRED',
        401
      );
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return createErrorResponse('Session ID is required', 'VALIDATION_ERROR', 400);
    }

    // Delete all messages for this session
    await AIChatService.deleteSession(sessionId, storeId);

    return createSuccessResponse({
      message: 'Chat session deleted successfully',
    });
  } catch (error) {
    return handleApiError(error, 'Failed to delete chat session');
  }
} 