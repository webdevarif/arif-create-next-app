import { NextResponse, NextRequest } from 'next/server';
import { CustomerService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { authenticateApiRequest, validatePhoneNumber, createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    console.log(`[API_SEARCH_CUSTOMERS] API route called with params:`, params);
    console.log(`[API_SEARCH_CUSTOMERS] Request URL:`, request.url);
    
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
        const query = searchParams.get('q') || '';
        const page = parseInt(searchParams.get('page') || '1', 10);
        const perPage = parseInt(searchParams.get('per-page') || '10', 10);
        const sort = searchParams.get('sort') || '';

        // Get customers from local database with server-side pagination, filtering, and sorting
        const result = await CustomerService.getCustomersByStoreIdWithPagination(storeId, {
            page,
            perPage,
            query,
            sort
        });

        // If the requested page is greater than total pages and there are customers, redirect to the last page
        if (page > result.totalPages && result.totalPages > 0) {
            const lastPageResult = await CustomerService.getCustomersByStoreIdWithPagination(storeId, {
                page: result.totalPages,
                perPage,
                query,
                sort
            });

            // console.log(`[API_SEARCH_CUSTOMERS] Redirecting from page ${page} to last page ${result.totalPages}`);

            // Convert to CustomerData format for consistency
            const formattedCustomers = lastPageResult.customers.map((customer: any) => {
                // Parse courier_data if it exists
                let parsedCourierData = null;
                if (customer.courier_data) {
                    try {
                        const fullCourierData = JSON.parse(customer.courier_data);
                        // Extract only the courierData part, remove the outer wrapper
                        parsedCourierData = fullCourierData.courierData || fullCourierData;
                    } catch (error) {
                        console.error("[API_SEARCH_CUSTOMERS] Error parsing courier data:", error);
                        parsedCourierData = null;
                    }
                }

                return {
                    id: customer.id,
                    name: customer.name || '',
                    email: customer.email || '',
                    phone: customer.phone || '',
                    billing_address: customer.billing_address || '',
                    billing_state: customer.billing_state || '',
                    store_id: customer.store_id,
                    date_created: customer.created_at?.toISOString() || new Date().toISOString(),
                    last_order_date: customer.last_order_date?.toISOString() || null,
                    total_spent: customer.total_spent?.toString() || '0',
                    order_count: customer.total_orders || 0,
                    courier_data: parsedCourierData,
                };
            });

            return NextResponse.json({
                success: true,
                customers: formattedCustomers,
                pagination: {
                    current_page: result.totalPages,
                    per_page: perPage,
                    total: lastPageResult.total,
                    total_pages: lastPageResult.totalPages,
                    has_next: false,
                    has_prev: result.totalPages > 1
                },
                filters: {
                    query: query,
                    sort: sort
                },
                total_customers: lastPageResult.total,
                redirect_to_page: result.totalPages
            });
        }

        // console.log(`[API_SEARCH_CUSTOMERS] Found ${result.customers.length} customers:`, result.customers.map((c: any) => ({ id: c.id, name: c.name, phone: c.phone })));

        // Convert to CustomerData format for consistency
        const formattedCustomers = result.customers.map((customer: any) => {
            // Parse courier_data if it exists
            let parsedCourierData = null;
            if (customer.courier_data) {
                try {
                    const fullCourierData = JSON.parse(customer.courier_data);
                    // Extract only the courierData part, remove the outer wrapper
                    parsedCourierData = fullCourierData.courierData || fullCourierData;
                } catch (error) {
                    console.error("[API_SEARCH_CUSTOMERS] Error parsing courier data:", error);
                    parsedCourierData = null;
                }
            }

            return {
                id: customer.id,
                name: customer.name || '',
                email: customer.email || '',
                phone: customer.phone || '',
                billing_address: customer.billing_address || '',
                billing_state: customer.billing_state || '',
                store_id: customer.store_id,
                date_created: customer.created_at?.toISOString() || new Date().toISOString(),
                last_order_date: customer.last_order_date?.toISOString() || null,
                total_spent: customer.total_spent?.toString() || '0',
                order_count: customer.total_orders || 0,
                courier_data: parsedCourierData,
            };
        });

        return NextResponse.json({
            success: true,
            customers: formattedCustomers,
            pagination: {
                current_page: page,
                per_page: perPage,
                total: result.total,
                total_pages: result.totalPages,
                has_next: page < result.totalPages,
                has_prev: page > 1
            },
            filters: {
                query: query,
                sort: sort
            },
            total_customers: result.total
        });

    } catch (error) {
        // console.error('[API_SEARCH_CUSTOMERS] Error:', error);
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.CUSTOMER_FETCH_FAILED,
            error: 'Failed to fetch customers.' 
        }, { status: 500 });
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

        const body = await request.json();
        const { name, email, phone, address, state } = body;

        // Validate required fields
        if (!name || !name.trim()) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
                error: 'Name is required and cannot be empty' 
            }, { status: 400 });
        }

        if (name.trim().length > 255) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
                error: 'Name is too long (maximum 255 characters)' 
            }, { status: 400 });
        }

        if (!phone || !phone.trim()) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_PHONE_REQUIRED,
                error: 'Phone number is required' 
            }, { status: 400 });
        }

        if (!address || !address.trim()) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_BILLING_ADDRESS_REQUIRED,
                error: 'Billing address is required' 
            }, { status: 400 });
        }

        if (address.trim().length > 255) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
                error: 'Billing address is too long (maximum 255 characters)' 
            }, { status: 400 });
        }

        if (!state || !state.trim()) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_BILLING_STATE_REQUIRED,
                error: 'Billing state is required' 
            }, { status: 400 });
        }

        if (state.trim().length > 100) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
                error: 'Billing state is too long (maximum 100 characters)' 
            }, { status: 400 });
        }

        // Validate phone number format
        const phoneValidation = validatePhoneNumber(phone);
        if (!phoneValidation.isValid) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_INVALID_PHONE,
                error: phoneValidation.error 
            }, { status: 400 });
        }

        // Validate email format if provided
        if (email && email.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return NextResponse.json({ 
                    success: false,
                    code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
                    error: 'Invalid email format' 
                }, { status: 400 });
            }
        }

        // Use normalized phone number from validation
        const standardizedPhone = phoneValidation.normalizedPhone || phone;

        // Check if customer already exists with this phone number using CustomerService
        const phoneExists = await CustomerService.checkPhoneNumberExists(phone, storeId);

        if (phoneExists) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_ALREADY_EXISTS,
                error: 'A customer with this phone number already exists.' 
            }, { status: 409 });
        }

        // Create new customer using CustomerService
        const customerData = {
            name: name,
            email: email || '',
            phone: standardizedPhone,
            store_id: storeId,
            billing_address: address,
            billing_state: state,
            date_created: new Date().toISOString(),
            last_order_date: null,
            total_spent: '0',
            order_count: 0,
            courier_data: null,
        };

        const result = await CustomerService.addCustomerByStoreId(customerData, storeId);

        if (!result.success) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
                error: result.error 
            }, { status: 400 });
        }

        return NextResponse.json({
            success: true,
            code: RESPONSE_CODE.CUSTOMER_ADDED_SUCCESS,
            message: 'Customer created successfully',
            customer: result.customer
        });

    } catch (error) {
        console.error('[API_CREATE_CUSTOMER] Error:', error);
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
            error: 'An unexpected error occurred.' 
        }, { status: 500 });
    }
}