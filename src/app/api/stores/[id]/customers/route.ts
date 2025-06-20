import { NextResponse, NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { StoreService } from '@/services/StoreService';
import { CustomerService } from '@/services/CustomerService';
import { db } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
        }

        const storeId = parseInt(params.id, 10);
        const ownerId = parseInt(session.user.id, 10);

        if (isNaN(storeId)) {
            return NextResponse.json({ error: 'Invalid store ID.' }, { status: 400 });
        }

        // Get search query from URL
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q') || '';
        const limit = parseInt(searchParams.get('limit') || '10', 10);

        // 1. Get store details to retrieve URL and API key
        const store = await StoreService.getStoreById(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 404 });
        }

        // 2. Use CustomerService to search for customers in the external store
        const customerResult = await CustomerService.searchCustomers(store, query, limit);

        if (!customerResult.success) {
            return NextResponse.json({ error: customerResult.error }, { status: 400 });
        }

        return NextResponse.json(customerResult);

    } catch (error) {
        console.error('[API_SEARCH_CUSTOMERS] Error:', error);
        return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
    }
}

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
        }

        const storeId = parseInt(params.id, 10);
        const ownerId = parseInt(session.user.id, 10);

        if (isNaN(storeId)) {
            return NextResponse.json({ error: 'Invalid store ID.' }, { status: 400 });
        }

        // Verify store ownership
        const store = await StoreService.getStoreById(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 404 });
        }

        const body = await request.json();
        const { first_name, last_name, email, phone, address, state } = body;

        // Validate required fields
        if (!first_name || !phone || !address || !state) {
            return NextResponse.json({ 
                error: 'Missing required fields: first_name, phone, address, state' 
            }, { status: 400 });
        }

        // Check if customer already exists with this phone number
        const existingCustomer = await db.customers.findFirst({
            where: {
                phone: phone,
                store_id: storeId
            }
        });

        if (existingCustomer) {
            return NextResponse.json({ 
                error: 'A customer with this phone number already exists.' 
            }, { status: 409 });
        }

        // Create new customer
        const newCustomer = await db.customers.create({
            data: {
                name: `${first_name} ${last_name || ''}`.trim(),
                email: email || null,
                phone: phone,
                store_id: storeId,
                billing_first_name: first_name,
                billing_last_name: last_name || '',
                billing_company: '',
                billing_address: address,
                billing_city: '',
                billing_state: state,
                billing_postcode: '',
                billing_country: 'BD',
                shipping_first_name: first_name,
                shipping_last_name: last_name || '',
                shipping_company: '',
                shipping_address_1: address,
                shipping_address_2: '',
                shipping_city: '',
                shipping_state: state,
                shipping_postcode: '',
                shipping_country: 'BD',
                total_orders: 0,
                total_spent: 0,
                last_order_date: null,
                courier_data: null,
            },
        });

        return NextResponse.json({
            success: true,
            message: 'Customer created successfully',
            customer: newCustomer
        });

    } catch (error) {
        console.error('[API_CREATE_CUSTOMER] Error:', error);
        return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
    }
} 