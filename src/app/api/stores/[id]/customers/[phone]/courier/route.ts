import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { StoreService } from '@/services/StoreService';
import { CustomerService } from '@/services/CustomerService';

// GET /api/stores/[id]/customers/[phone]/courier
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
        }

        const storeId = parseInt(params.id, 10);
        const phone = decodeURIComponent(params.phone);
        const ownerId = parseInt(session.user.id, 10);

        if (isNaN(storeId)) {
            return NextResponse.json({ error: 'Invalid store ID.' }, { status: 400 });
        }

        // Verify store ownership
        const store = await StoreService.getStoreById(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 404 });
        }

        // First, try to get existing courier data from database
        let result = await CustomerService.getCourierData(phone, storeId);

        // If no data exists in database, fetch from external API and save it
        if (!result.success) {
            console.log(`[COURIER_API] No existing data found for ${phone}, fetching from external API...`);
            
            try {
                const fetchResult = await CustomerService.fetchAndUpdateCourierData(phone, storeId);
                
                if (fetchResult.success) {
                    console.log(`[COURIER_API] ✅ Successfully fetched and saved courier data for ${phone}`);
                    return NextResponse.json({
                        success: true,
                        data: fetchResult.data,
                        lastUpdated: new Date().toISOString(),
                        source: 'external_api'
                    });
                } else {
                    console.error(`[COURIER_API] ❌ Failed to fetch courier data for ${phone}:`, fetchResult.error);
                    return NextResponse.json({
                        success: false,
                        error: fetchResult.error || 'Failed to fetch courier data from external API'
                    }, { status: 500 });
                }
            } catch (fetchError) {
                console.error(`[COURIER_API] ❌ Error fetching courier data for ${phone}:`, fetchError);
                return NextResponse.json({
                    success: false,
                    error: 'Failed to fetch courier data from external API'
                }, { status: 500 });
            }
        }

        // Return existing data from database
        return NextResponse.json({
            success: true,
            data: result.data,
            lastUpdated: result.lastUpdated,
            source: 'database'
        });

    } catch (error) {
        console.error('Error fetching courier data:', error);
        return NextResponse.json({ 
            success: false,
            error: 'An internal error occurred.' 
        }, { status: 500 });
    }
}

// POST /api/stores/[id]/customers/[phone]/courier
export async function POST(
    request: NextRequest,
    { params }: { params: { id: string; phone: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
        }

        const storeId = parseInt(params.id, 10);
        const ownerId = parseInt(session.user.id, 10);
        const phone = decodeURIComponent(params.phone);

        if (isNaN(storeId)) {
            return NextResponse.json({ error: 'Invalid store ID.' }, { status: 400 });
        }

        // Verify store ownership
        const store = await StoreService.getStoreById(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 404 });
        }

        // Fetch and update courier data
        const result = await CustomerService.fetchAndUpdateCourierData(phone, storeId);

        if (!result.success) {
            return NextResponse.json({ error: result.error }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            data: result.data,
            updated: result.updated
        });

    } catch (error) {
        console.error('[API_UPDATE_COURIER_DATA] Error:', error);
        return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
    }
} 