import { NextResponse, NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { StoreService } from '@/services/StoreService';
import { CustomerService } from '@/services/CustomerService';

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

        // Verify store ownership
        const store = await StoreService.getStoreById(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 404 });
        }

        // Get customers from local database
        const customers = await CustomerService.getCustomersFromDb(storeId);

        // Convert to ApiCustomer format for consistency
        const apiCustomers = customers.map(customer => ({
            id: customer.id,
            username: customer.name || '',
            email: customer.email || '',
            first_name: customer.billing_first_name || '',
            last_name: customer.billing_last_name || '',
            display_name: customer.name || '',
            billing: {
                address_1: customer.billing_address || '',
                address_2: '',
                city: customer.billing_city || '',
                state: customer.billing_state || '',
                postcode: customer.billing_postcode || '',
                country: customer.billing_country || 'BD',
                phone: customer.phone || '',
            },
            shipping: {
                address_1: customer.shipping_address_1 || '',
                address_2: customer.shipping_address_2 || '',
                city: customer.shipping_city || '',
                state: customer.shipping_state || '',
                postcode: customer.shipping_postcode || '',
                country: customer.shipping_country || 'BD',
            },
            date_created: customer.created_at?.toISOString() || new Date().toISOString(),
            last_order_date: customer.last_order_date?.toISOString() || null,
            total_spent: customer.total_spent?.toString() || '0',
            order_count: customer.total_orders || 0,
            courier_data: customer.courier_data,
        }));

        return NextResponse.json({
            success: true,
            customers: apiCustomers,
            total: apiCustomers.length,
        });

    } catch (error) {
        console.error('[API_GET_LOCAL_CUSTOMERS] Error:', error);
        return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
    }
} 