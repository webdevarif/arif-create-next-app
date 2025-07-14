import { NextRequest, NextResponse } from 'next/server';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';
import { StoreService, CustomerService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';

// GET /api/stores/[id]/customers/[phone]
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        console.log('[CUSTOMER_API] Request received for store ID:', params?.id, 'phone:', params?.phone);
        
        const storeId = params?.id ? parseInt(params.id) : NaN;
        const phone = params?.phone ? decodeURIComponent(params.phone) : '';
        
        if (!params?.id || isNaN(storeId)) {
            console.log('[CUSTOMER_API] Invalid store ID:', params?.id);
            return createErrorResponse(
                'Invalid store ID',
                RESPONSE_CODE.STORE_INVALID_ID,
                400
            );
        }

        if (!phone) {
            console.log('[CUSTOMER_API] Missing phone parameter');
            return createErrorResponse(
                'Phone parameter is required',
                RESPONSE_CODE.CUSTOMER_PHONE_REQUIRED,
                400
            );
        }

        console.log('[CUSTOMER_API] Authenticating request for store ID:', storeId);
        
        // Authenticate request
        const authResult = await StoreService.authenticateRequest(request, storeId);
        if (!authResult) {
            console.log('[CUSTOMER_API] Authentication failed');
            return createErrorResponse(
                'Authentication required',
                RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                401
            );
        }

        const store = authResult.store;
        if (!store) {
            console.log('[CUSTOMER_API] Store not found after authentication');
            return createErrorResponse(
                'Store not found',
                RESPONSE_CODE.STORE_NOT_FOUND,
                404
            );
        }

        console.log('[CUSTOMER_API] Store found:', { id: store.id, name: store.name });
        console.log('[CUSTOMER_API] Fetching customer by phone:', phone);

        let customer = await CustomerService.getCustomerByPhone(phone, storeId);

        if (!customer.success || !customer.customer?.id) {
            console.error(`[CUSTOMER_API] ❌ Error fetching customer data for ${phone}:`, customer.error);
            return createErrorResponse(
                customer.error || 'Customer not found',
                RESPONSE_CODE.CUSTOMER_NOT_FOUND,
                404
            );
        }

        console.log('[CUSTOMER_API] Customer found:', { id: customer.customer.id, name: customer.customer.name });

        // TODO: Implement getOrdersByCustomerIdAndStoreId method
        // For now, return empty orders array
        let orders = { orders: [] };

        // Return existing data from database
        return createSuccessResponse(
            {
                customer: customer.customer,
                orders: orders,
            },
            RESPONSE_CODE.CUSTOMER_FETCH_SUCCESS,
            200,
            "Customer fetched successfully"
        );

    } catch (error) {
        console.error('[CUSTOMER_API] Unexpected error:', error);
        return handleApiError(error, 'CUSTOMER_API');
    }
}

// PUT /api/stores/[id]/customers/[phone]
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        console.log('[CUSTOMER_API] PUT request received for store ID:', params?.id, 'phone:', params?.phone);
        
        const storeId = params?.id ? parseInt(params.id) : NaN;
        const phone = params?.phone ? decodeURIComponent(params.phone) : '';
        
        if (!params?.id || isNaN(storeId)) {
            console.log('[CUSTOMER_API] Invalid store ID:', params?.id);
            return createErrorResponse(
                'Invalid store ID',
                RESPONSE_CODE.STORE_INVALID_ID,
                400
            );
        }

        if (!phone) {
            console.log('[CUSTOMER_API] Missing phone parameter');
            return createErrorResponse(
                'Phone parameter is required',
                RESPONSE_CODE.CUSTOMER_PHONE_REQUIRED,
                400
            );
        }

        console.log('[CUSTOMER_API] Authenticating PUT request for store ID:', storeId);
        
        // Authenticate request
        const authResult = await StoreService.authenticateRequest(request, storeId);
        if (!authResult) {
            console.log('[CUSTOMER_API] Authentication failed');
            return createErrorResponse(
                'Authentication required',
                RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                401
            );
        }

        const store = authResult.store;
        if (!store) {
            console.log('[CUSTOMER_API] Store not found after authentication');
            return createErrorResponse(
                'Store not found',
                RESPONSE_CODE.STORE_NOT_FOUND,
                404
            );
        }
        
        // GET CUSTOMER
        let customer = await CustomerService.getCustomerByPhone(phone, storeId);

        if (!customer.success || !customer.customer?.id) {
            return createErrorResponse(
                customer.error || 'Customer not found',
                RESPONSE_CODE.CUSTOMER_NOT_FOUND,
                404
            );
        }

        const body = await request.json();
        const updateType = body.type; // "customer" or "courier"

        if (updateType === "customer") {
            // TODO: Implement updateCustomerByStoreId method
            return createErrorResponse(
                "Customer update not implemented yet",
                RESPONSE_CODE.CUSTOMER_UPDATED_FAILED,
                501
            );
        } else if (updateType === "courier") {
            // Update only courier_data field
            const courierData = body.courier_data;
            const updated = await CustomerService.updateCourierData(customer.customer.id, courierData, storeId);
            return createSuccessResponse(
                { customer: updated },
                RESPONSE_CODE.CUSTOMER_UPDATED_SUCCESS,
                200,
                "Courier data updated successfully"
            );
        } else {
            return createErrorResponse(
                "Invalid update type. Use 'customer' or 'courier'.",
                RESPONSE_CODE.CUSTOMER_UPDATED_FAILED,
                400
            );
        }
    } catch (error) {
        console.error('[CUSTOMER_API] PUT Unexpected error:', error);
        return handleApiError(error, 'CUSTOMER_API_PUT');
    }
}

// DELETE /api/stores/[id]/customers/[phone]
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        console.log('[CUSTOMER_API] DELETE request received for store ID:', params?.id, 'phone:', params?.phone);
        
        const storeId = params?.id ? parseInt(params.id) : NaN;
        const phone = params?.phone ? decodeURIComponent(params.phone) : '';
        
        if (!params?.id || isNaN(storeId)) {
            console.log('[CUSTOMER_API] Invalid store ID:', params?.id);
            return createErrorResponse(
                'Invalid store ID',
                RESPONSE_CODE.STORE_INVALID_ID,
                400
            );
        }

        if (!phone) {
            console.log('[CUSTOMER_API] Missing phone parameter');
            return createErrorResponse(
                'Phone parameter is required',
                RESPONSE_CODE.CUSTOMER_PHONE_REQUIRED,
                400
            );
        }

        console.log('[CUSTOMER_API] Authenticating DELETE request for store ID:', storeId);
        
        // Authenticate request
        const authResult = await StoreService.authenticateRequest(request, storeId);
        if (!authResult) {
            console.log('[CUSTOMER_API] Authentication failed');
            return createErrorResponse(
                'Authentication required',
                RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                401
            );
        }

        const store = authResult.store;
        if (!store) {
            console.log('[CUSTOMER_API] Store not found after authentication');
            return createErrorResponse(
                'Store not found',
                RESPONSE_CODE.STORE_NOT_FOUND,
                404
            );
        }

        // GET CUSTOMER
        let customer = await CustomerService.getCustomerByPhone(phone, storeId);

        if (!customer.success || !customer.customer?.id) {
            return createErrorResponse(
                customer.error || 'Customer not found',
                RESPONSE_CODE.CUSTOMER_NOT_FOUND,
                404
            );
        }

        // TODO: Implement deleteCustomerByStoreId method
        return createErrorResponse(
            "Customer deletion not implemented yet",
            RESPONSE_CODE.CUSTOMER_DELETED_FAILED,
            501
        );
    } catch (error) {
        console.error('[CUSTOMER_API] DELETE Unexpected error:', error);
        return handleApiError(error, 'CUSTOMER_API_DELETE');
    }
}