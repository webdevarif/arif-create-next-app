import { NextRequest, NextResponse } from 'next/server';
import { authenticateApiRequest, createErrorResponse, createSuccessResponse, handleApiError } from '@/lib/utils';
import { StoreService, CustomerService, OrderService } from '@/services/main';
import RESPONSE_CODE from '@/lib/response-code';

// GET /api/stores/[id]/customers/[phone]/courier
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        const storeId = parseInt(params.id, 10);
        const phone = decodeURIComponent(params.phone);

        if (isNaN(storeId)) {
            return createErrorResponse('Invalid store ID.', RESPONSE_CODE.STORE_INVALID_ID, 400);
        }

        // Use the comprehensive authentication middleware
        const authResult = await authenticateApiRequest(request, storeId);
        if (!authResult.success) {
            return createErrorResponse(
                authResult.error || 'Authentication failed',
                authResult.code || RESPONSE_CODE.UNAUTHORIZED,
                authResult.status || 401
            );
        }

        let customer = await CustomerService.getCustomerByPhone(phone, storeId);

        if (!customer.success || !customer.customer?.id) {
            console.error(`[CUSTOMER_API] ❌ Error fetching customer data for ${phone}:`, customer.error);
            return createErrorResponse(
                customer.error || 'Customer not found',
                RESPONSE_CODE.CUSTOMER_NOT_FOUND,
                404
            );
        }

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
        console.error('Error fetching courier data:', error);
        return createErrorResponse(
            'An internal error occurred.',
            RESPONSE_CODE.CUSTOMER_FETCH_FAILED,
            500
        );
    }
}

// PUT /api/stores/[id]/customers/[phone]
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        const storeId = parseInt(params.id, 10);
        const phone = decodeURIComponent(params.phone);

        if (isNaN(storeId)) {
            return createErrorResponse('Invalid store ID.', RESPONSE_CODE.STORE_INVALID_ID, 400);
        }

        // Use the comprehensive authentication middleware
        const authResult = await authenticateApiRequest(request, storeId);
        if (!authResult.success) {
            return createErrorResponse(
                authResult.error || 'Authentication failed',
                authResult.code || RESPONSE_CODE.UNAUTHORIZED,
                authResult.status || 401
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
        console.error('Error updating customer:', error);
        return createErrorResponse(
            'An internal error occurred.',
            RESPONSE_CODE.CUSTOMER_UPDATED_FAILED,
            500
        );
    }
}

// DELETE /api/stores/[id]/customers/[phone]
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        const storeId = parseInt(params.id, 10);
        const phone = decodeURIComponent(params.phone);

        if (isNaN(storeId)) {
            return createErrorResponse('Invalid store ID.', RESPONSE_CODE.STORE_INVALID_ID, 400);
        }

        // Use the comprehensive authentication middleware
        const authResult = await authenticateApiRequest(request, storeId);
        if (!authResult.success) {
            return createErrorResponse(
                authResult.error || 'Authentication failed',
                authResult.code || RESPONSE_CODE.UNAUTHORIZED,
                authResult.status || 401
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
        console.error('Error deleting customer:', error);
        return createErrorResponse(
            'An internal error occurred.',
            RESPONSE_CODE.CUSTOMER_DELETED_FAILED,
            500
        );
    }
}