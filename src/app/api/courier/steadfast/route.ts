// src/app/api/courier/steadfast/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { SteadfastOrderRequest, SteadfastBulkOrderRequest, SteadfastOrderResponse, SteadfastBulkOrderResponse } from '@/types/courierTypes';

// Helper function to make Steadfast API requests
async function makeSteadfastRequest(endpoint: string, data: any): Promise<Response> {
  if (!process.env.STEADFAST_COURIER_API_KEY || !process.env.STEADFAST_COURIER_SECRET_KEY) {
    throw new Error('Steadfast API credentials not configured');
  }

  const response = await fetch(`${process.env.STEADFAST_COURIER_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Api-Key': process.env.STEADFAST_COURIER_API_KEY,
      'Secret-Key': process.env.STEADFAST_COURIER_SECRET_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  return response;
}

// POST /api/courier/steadfast - Create single order
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body: SteadfastOrderRequest = await request.json();

    // Validate required fields
    const requiredFields = ['invoice', 'recipient_name', 'recipient_phone', 'recipient_address', 'cod_amount'];
    for (const field of requiredFields) {
      if (!body[field as keyof SteadfastOrderRequest]) {
        return NextResponse.json({ 
          error: `Missing required field: ${field}` 
        }, { status: 400 });
      }
    }

    // Validate phone number (must be 11 digits)
    if (!/^\d{11}$/.test(body.recipient_phone)) {
      return NextResponse.json({ 
        error: 'Recipient phone must be 11 digits' 
      }, { status: 400 });
    }

    // Validate alternative phone if provided
    if (body.alternative_phone && !/^\d{11}$/.test(body.alternative_phone)) {
      return NextResponse.json({ 
        error: 'Alternative phone must be 11 digits' 
      }, { status: 400 });
    }

    // Validate COD amount
    if (body.cod_amount < 0) {
      return NextResponse.json({ 
        error: 'COD amount cannot be less than 0' 
      }, { status: 400 });
    }

    // Validate delivery type
    if (body.delivery_type !== undefined && ![0, 1].includes(body.delivery_type)) {
      return NextResponse.json({ 
        error: 'Delivery type must be 0 (home delivery) or 1 (point delivery)' 
      }, { status: 400 });
    }

    // Make request to Steadfast API
    const response = await makeSteadfastRequest('/create_order', body);
    const result: SteadfastOrderResponse = await response.json();

    if (!response.ok) {
      return NextResponse.json({ 
        error: result.message || 'Failed to create order with Steadfast' 
      }, { status: response.status });
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      consignment: result.consignment,
    });

  } catch (error) {
    console.error('[STEADFAST_CREATE_ORDER] Error:', error);
    return NextResponse.json({ 
      error: 'An unexpected error occurred while creating the order.' 
    }, { status: 500 });
  }
}

// PUT /api/courier/steadfast - Create bulk orders
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body: SteadfastBulkOrderRequest = await request.json();

    // Validate data array
    if (!body.data || !Array.isArray(body.data)) {
      return NextResponse.json({ 
        error: 'Data must be an array' 
      }, { status: 400 });
    }

    // Validate array length (max 500 items)
    if (body.data.length > 500) {
      return NextResponse.json({ 
        error: 'Maximum 500 orders allowed in bulk request' 
      }, { status: 400 });
    }

    if (body.data.length === 0) {
      return NextResponse.json({ 
        error: 'Data array cannot be empty' 
      }, { status: 400 });
    }

    // Validate each order in the array
    for (let i = 0; i < body.data.length; i++) {
      const order = body.data[i];
      const requiredFields = ['invoice', 'recipient_name', 'recipient_phone', 'recipient_address', 'cod_amount'];
      
      for (const field of requiredFields) {
        if (!order[field as keyof SteadfastOrderRequest]) {
          return NextResponse.json({ 
            error: `Order ${i + 1}: Missing required field: ${field}` 
          }, { status: 400 });
        }
      }

      // Validate phone numbers
      if (!/^\d{11}$/.test(order.recipient_phone)) {
        return NextResponse.json({ 
          error: `Order ${i + 1}: Recipient phone must be 11 digits` 
        }, { status: 400 });
      }

      if (order.alternative_phone && !/^\d{11}$/.test(order.alternative_phone)) {
        return NextResponse.json({ 
          error: `Order ${i + 1}: Alternative phone must be 11 digits` 
        }, { status: 400 });
      }

      // Validate COD amount
      if (order.cod_amount < 0) {
        return NextResponse.json({ 
          error: `Order ${i + 1}: COD amount cannot be less than 0` 
        }, { status: 400 });
      }

      // Validate delivery type
      if (order.delivery_type !== undefined && ![0, 1].includes(order.delivery_type)) {
        return NextResponse.json({ 
          error: `Order ${i + 1}: Delivery type must be 0 (home delivery) or 1 (point delivery)` 
        }, { status: 400 });
      }
    }

    // Make request to Steadfast API
    const response = await makeSteadfastRequest('/create_order/bulk-order', body);
    const result: SteadfastBulkOrderResponse = await response.json();

    if (!response.ok) {
      return NextResponse.json({ 
        error: 'Failed to create bulk orders with Steadfast' 
      }, { status: response.status });
    }

    return NextResponse.json({
      success: true,
      message: 'Bulk orders processed successfully',
      data: result.data,
    });

  } catch (error) {
    console.error('[STEADFAST_BULK_CREATE_ORDER] Error:', error);
    return NextResponse.json({ 
      error: 'An unexpected error occurred while creating bulk orders.' 
    }, { status: 500 });
  }
}
