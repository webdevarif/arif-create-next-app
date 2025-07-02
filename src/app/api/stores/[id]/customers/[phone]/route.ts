import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { StoreService } from '@/services/StoreService';
import { CustomerService } from '@/services/CustomerService';
import RESPONSE_CODE from '@/lib/response-code';
import { OrderService } from '@/services/OrderService';
import { validateApiKey } from '@/lib/auth-api-key';

// GET /api/stores/[id]/customers/[phone]/courier
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        const session = await auth();
        const apiKey = request.headers.get('x-api-key');

        let ownerId;

        const storeId = parseInt(params.id, 10);
        const phone = decodeURIComponent(params.phone);

        if (isNaN(storeId)) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_INVALID_ID,
                error: 'Invalid store ID.' 
            }, { status: 400 });
        }

        if (session?.user?.id) {
            ownerId = parseInt(session.user.id, 10);
        } else if (apiKey) {
            const validatedStore = await validateApiKey(apiKey);
            if (validatedStore && validatedStore.id === storeId) {
                ownerId = validatedStore.owner_id;
            } else {
                return NextResponse.json({ 
                    success: false,
                    code: RESPONSE_CODE.UNAUTHORIZED,
                    error: 'Invalid API key for this store.' 
                }, { status: 401 });
            }
        } else {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Authentication required.' 
            }, { status: 401 });
        }

        if (!ownerId) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Could not determine owner from session or API key.' 
            }, { status: 401 });
        }

        // Verify store ownership
        const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_NOT_OWNER,
                error: 'Store not found or access denied.' 
            }, { status: 403 });
        }

        let customer = await CustomerService.getCustomerByPhoneAndStoreId(phone, storeId);

        if (!customer.success || !customer.customer?.id) {
            console.error(`[CUSTOMER_API] ❌ Error fetching customer data for ${phone}:`, customer.error);
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_NOT_FOUND,
                error: customer.error 
            }, { status: 404 });
        }

        // GET CUSTOMER ORDERS
        let orders = await OrderService.getOrdersByCustomerIdAndStoreId(customer.customer.id, storeId, { page: 1, limit: 10, skip: 0, search: '' });

        // Return existing data from database
        return NextResponse.json({
            success: true,
            code: RESPONSE_CODE.CUSTOMER_FETCH_SUCCESS,
            message: "Customer fetched successfully",
            customer: customer.customer,
            orders: orders,
        });

    } catch (error) {
        console.error('Error fetching courier data:', error);
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.CUSTOMER_FETCH_FAILED,
            error: 'An internal error occurred.' 
        }, { status: 500 });
    }
}

// PUT /api/stores/[id]/customers/[phone]
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        const session = await auth();
        const apiKey = request.headers.get('x-api-key');

        let ownerId;

        const storeId = parseInt(params.id, 10);
        const phone = decodeURIComponent(params.phone);

        if (isNaN(storeId)) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_INVALID_ID,
                error: 'Invalid store ID.' 
            }, { status: 400 });
        }

        if (session?.user?.id) {
            ownerId = parseInt(session.user.id, 10);
        } else if (apiKey) {
            const validatedStore = await validateApiKey(apiKey);
            if (validatedStore && validatedStore.id === storeId) {
                ownerId = validatedStore.owner_id;
            } else {
                return NextResponse.json({ 
                    success: false,
                    code: RESPONSE_CODE.UNAUTHORIZED,
                    error: 'Invalid API key for this store.' 
                }, { status: 401 });
            }
        } else {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Authentication required.' 
            }, { status: 401 });
        }

        if (!ownerId) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Could not determine owner from session or API key.' 
            }, { status: 401 });
        }

        // Verify store ownership
        const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_NOT_OWNER,
                error: 'Store not found or access denied.' 
            }, { status: 403 });
        }
        
        // GET CUSTOMER
        let customer = await CustomerService.getCustomerByPhoneAndStoreId(phone, storeId);

        if (!customer.success || !customer.customer?.id) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_NOT_FOUND,
                error: customer.error 
            }, { status: 404 });
        }

        const body = await request.json();
        const updateType = body.type; // "customer" or "courier"

        if (updateType === "customer") {
            // Update customer info fields
            const updateData = body.data || {};
            const updated = await CustomerService.updateCustomerByStoreId(customer.customer.id, updateData, storeId);
            return NextResponse.json({
                success: true,
                code: RESPONSE_CODE.CUSTOMER_UPDATED_SUCCESS,
                message: "Customer information updated successfully",
                customer: updated
            });
        } else if (updateType === "courier") {
            // Update only courier_data field
            const courierData = body.courier_data;
            const updated = await CustomerService.updateCourierDataByStoreId(customer.customer.id, courierData, storeId);
            return NextResponse.json({
                success: true,
                code: RESPONSE_CODE.CUSTOMER_UPDATED_SUCCESS,
                message: "Courier data updated successfully",
                customer: updated
            });
        } else {
            return NextResponse.json({
                success: false,
                code: RESPONSE_CODE.CUSTOMER_UPDATED_FAILED,
                error: "Invalid update type. Use 'customer' or 'courier'."
            }, { status: 400 });
        }

    } catch (error) {
        console.error('Error updating customer:', error);
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.CUSTOMER_UPDATED_FAILED,
            error: 'An internal error occurred.' 
        }, { status: 500 });
    }
}

// DELETE /api/stores/[id]/customers/[phone]
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        const session = await auth();
        const apiKey = request.headers.get('x-api-key');

        let ownerId;

        const storeId = parseInt(params.id, 10);
        const phone = decodeURIComponent(params.phone);

        if (isNaN(storeId)) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_INVALID_ID,
                error: 'Invalid store ID.' 
            }, { status: 400 });
        }

        if (session?.user?.id) {
            ownerId = parseInt(session.user.id, 10);
        } else if (apiKey) {
            const validatedStore = await validateApiKey(apiKey);
            if (validatedStore && validatedStore.id === storeId) {
                ownerId = validatedStore.owner_id;
            } else {
                return NextResponse.json({ 
                    success: false,
                    code: RESPONSE_CODE.UNAUTHORIZED,
                    error: 'Invalid API key for this store.' 
                }, { status: 401 });
            }
        } else {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Authentication required.' 
            }, { status: 401 });
        }

        if (!ownerId) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Could not determine owner from session or API key.' 
            }, { status: 401 });
        }

        // Verify store ownership
        const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_NOT_OWNER,
                error: 'Store not found or access denied.' 
            }, { status: 403 });
        }
        
        // GET CUSTOMER
        let customer = await CustomerService.getCustomerByPhoneAndStoreId(phone, storeId);

        if (!customer.success || !customer.customer?.id) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_NOT_FOUND,
                error: customer.error 
            }, { status: 404 });
        }

        // DELETE CUSTOMER
        let deleted = await CustomerService.deleteCustomerByStoreId(customer.customer.id, storeId);
        return NextResponse.json({
            success: true,
            code: RESPONSE_CODE.CUSTOMER_DELETED_SUCCESS,
            message: "Customer deleted successfully",
            customer: deleted
        });
    } catch (error) {
        console.error('Error deleting customer:', error);
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.CUSTOMER_DELETED_FAILED,
            error: 'An internal error occurred.' 
        }, { status: 500 });
    }
}