// src/app/api/courier/steadfast/track/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

// This function calls the public, unauthenticated Steadfast API endpoint for tracking.
async function makeSteadfastTrackingRequest(trackingCode: string): Promise<Response> {
  // NOTE: This uses a public API endpoint derived from their tracking page.
  // It does not require API keys, but may be less stable than private, authenticated APIs.
  const response = await fetch(`https://steadfast.com.bd/api/v1/status-by-trackingcode/${trackingCode}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response;
}

// This endpoint is protected by our own app's authentication.
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body: { trackingCode: string } = await request.json();

    if (!body.trackingCode) {
      return NextResponse.json({ error: 'Tracking code is required.' }, { status: 400 });
    }

    const response = await makeSteadfastTrackingRequest(body.trackingCode);
    
    // Steadfast API returns HTML for "Not Found", so we check content-type
    if (response.headers.get('content-type')?.includes('text/html')) {
        return NextResponse.json({ error: 'Tracking information not found.' }, { status: 404 });
    }
    
    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json({ 
        error: 'Failed to fetch tracking details from Steadfast' 
      }, { status: response.status });
    }

    return NextResponse.json(result);

  } catch (error) {
    console.error('[STEADFAST_TRACKING] Error:', error);
    return NextResponse.json({ 
      error: 'An unexpected error occurred while fetching tracking details.' 
    }, { status: 500 });
  }
}
