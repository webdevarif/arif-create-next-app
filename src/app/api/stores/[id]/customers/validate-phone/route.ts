import { NextRequest, NextResponse } from 'next/server';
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
        const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 404 });
        }

        // Get phone number from query params
        const { searchParams } = new URL(request.url);
        const phone = searchParams.get('phone');

        if (!phone) {
            return NextResponse.json({ error: 'Phone number is required.' }, { status: 400 });
        }

        // Check if phone number exists in this store
        const phoneExists = await CustomerService.checkPhoneNumberExists(phone, storeId);

        return NextResponse.json({
            available: !phoneExists,
            phone: phone,
            store_id: storeId
        });

    } catch (error) {
        console.error('[VALIDATE_PHONE] Error:', error);
        return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
    }
} 