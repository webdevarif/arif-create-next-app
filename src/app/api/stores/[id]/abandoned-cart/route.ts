// src/app/api/stores/[id]/abandoned-cart/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AbandonedService } from '@/services/main';
import { authenticateApiRequest, createErrorResponse } from '@/lib/utils';
import RESPONSE_CODE from '@/lib/response-code';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
        return createErrorResponse(
            'Invalid store ID',
            RESPONSE_CODE.STORE_INVALID_ID,
            400
        );
    }

    // Use the comprehensive authentication middleware
    const authResult = await authenticateApiRequest(request, storeId);
    if (!authResult.success) {
        return createErrorResponse(
            authResult.error || 'Authentication failed', 
            authResult.code || RESPONSE_CODE.AUTHENTICATION_REQUIRED, 
            authResult.status || 401
        );
    }

    // Get search query from URL
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const search = searchParams.get('search') || '';
    const sort = searchParams.get('sort') || 'created_at_desc';

    const result = await AbandonedService.getAbandonedByStore(storeId, {
      page,
      limit,
      search,
      sort
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch abandoned carts' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      abandoned: result.abandoned,
      pagination: {
        total: result.total,
        total_pages: Math.ceil((result.total || 0) / limit),
        current_page: page,
        per_page: limit
      }
    });
  } catch (error) {
    console.error('Error fetching abandoned carts:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/stores/[id]/abandoned-cart - Create new abandoned cart
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
        return createErrorResponse(
            'Invalid store ID',
            RESPONSE_CODE.STORE_INVALID_ID,
            400
        );
    }

    // Use the comprehensive authentication middleware
    const authResult = await authenticateApiRequest(request, storeId);
    if (!authResult.success) {
        return createErrorResponse(
            authResult.error || 'Authentication failed', 
            authResult.code || RESPONSE_CODE.AUTHENTICATION_REQUIRED, 
            authResult.status || 401
        );
    }

    // Parse request body with error handling
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error('Error parsing request body:', parseError);
      
      // Dynamic required fields based on the actual schema
      const requiredFields = {
        phone: { type: 'string', required: true, description: 'Customer phone number' },
        cart_data: { type: 'string', required: true, description: 'JSON string containing cart information' }
      };
      
      const optionalFields = {
        name: { type: 'string', required: false, description: 'Customer name' },
        email: { type: 'string', required: false, description: 'Customer email address' },
        status: { type: 'string', required: false, description: 'Cart status', default: 'pending' }
      };
      
      return NextResponse.json(
        { 
          error: 'Invalid JSON in request body',
          message: 'Please provide a valid JSON object with the following fields:',
          schema: {
            required: requiredFields,
            optional: optionalFields
          },
          example: {
            phone: '+1234567890',
            name: 'John Doe',
            email: 'john@example.com',
            cart_data: '{"items": [{"name": "Product 1", "qty": 2, "price": 10.99}]}',
            status: 'pending'
          }
        },
        { status: 400 }
      );
    }

    if (!body) {
      const requiredFields = {
        phone: { type: 'string', required: true, description: 'Customer phone number' },
        cart_data: { type: 'string', required: true, description: 'JSON string containing cart information' }
      };
      
      return NextResponse.json(
        { 
          error: 'Request body is required',
          message: 'Please provide a JSON object with the following required fields:',
          required_fields: requiredFields
        },
        { status: 400 }
      );
    }

    const { phone, name, email, cart_data, status = 'pending' } = body;

    // Dynamic validation with specific field checks
    const validationErrors = [];
    const receivedData: Record<string, any> = {};
    
    // Check required fields
    if (!phone) {
      validationErrors.push({ field: 'phone', error: 'Phone number is required' });
    } else if (typeof phone !== 'string') {
      validationErrors.push({ field: 'phone', error: 'Phone must be a string' });
    }
    
    if (!cart_data) {
      validationErrors.push({ field: 'cart_data', error: 'Cart data is required' });
    } else if (typeof cart_data !== 'string') {
      validationErrors.push({ field: 'cart_data', error: 'Cart data must be a string' });
    }
    
    // Check optional fields
    if (name !== undefined && typeof name !== 'string') {
      validationErrors.push({ field: 'name', error: 'Name must be a string' });
    }
    
    if (email !== undefined && typeof email !== 'string') {
      validationErrors.push({ field: 'email', error: 'Email must be a string' });
    }
    
    if (status !== undefined && typeof status !== 'string') {
      validationErrors.push({ field: 'status', error: 'Status must be a string' });
    }
    
    // Build received data object
    receivedData.phone = phone || 'missing';
    receivedData.cart_data = cart_data || 'missing';
    receivedData.name = name || 'not provided';
    receivedData.email = email || 'not provided';
    receivedData.status = status || 'defaults to "pending"';

    if (validationErrors.length > 0) {
      const missingFields = validationErrors
        .filter(err => err.error.includes('required'))
        .map(err => err.field);
      
      const invalidFields = validationErrors
        .filter(err => !err.error.includes('required'))
        .map(err => ({ field: err.field, error: err.error }));
      
      return NextResponse.json(
        { 
          error: validationErrors.length === 1 ? validationErrors[0].error : 'Validation failed',
          validation_errors: validationErrors,
          missing_required_fields: missingFields,
          invalid_fields: invalidFields,
          message: 'Please fix the following issues:',
          schema: {
            required: {
              phone: { type: 'string', description: 'Customer phone number' },
              cart_data: { type: 'string', description: 'JSON string containing cart information' }
            },
            optional: {
              name: { type: 'string', description: 'Customer name' },
              email: { type: 'string', description: 'Customer email address' },
              status: { type: 'string', description: 'Cart status', default: 'pending' }
            }
          },
          received_data: receivedData
        },
        { status: 400 }
      );
    }

    const result = await AbandonedService.addAbandoned({
      phone,
      name,
      email,
      cart_data,
      status
    }, storeId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to create abandoned cart' },
        { status: 500 }
      );
    }

    return NextResponse.json(result.abandoned, { status: 201 });
  } catch (error) {
    console.error('Error creating abandoned cart:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}