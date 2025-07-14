import { NextRequest, NextResponse } from 'next/server';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { authenticateApiRequest, createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';

// Static Bangladesh districts data
const BANGLADESH_DISTRICTS = [
    { value: "BD-05", label: "Bagerhat" },
    { value: "BD-01", label: "Bandarban" },
    { value: "BD-02", label: "Barguna" },
    { value: "BD-06", label: "Barishal" },
    { value: "BD-07", label: "Bhola" },
    { value: "BD-03", label: "Bogura" },
    { value: "BD-04", label: "Brahmanbaria" },
    { value: "BD-09", label: "Chandpur" },
    { value: "BD-10", label: "Chattogram" },
    { value: "BD-12", label: "Chuadanga" },
    { value: "BD-11", label: "Cox's Bazar" },
    { value: "BD-08", label: "Cumilla" },
    { value: "BD-13", label: "Dhaka" },
    { value: "BD-14", label: "Dinajpur" },
    { value: "BD-15", label: "Faridpur" },
    { value: "BD-16", label: "Feni" },
    { value: "BD-19", label: "Gaibandha" },
    { value: "BD-18", label: "Gazipur" },
    { value: "BD-17", label: "Gopalganj" },
    { value: "BD-20", label: "Habiganj" },
    { value: "BD-21", label: "Jamalpur" },
    { value: "BD-22", label: "Jashore" },
    { value: "BD-25", label: "Jhalokati" },
    { value: "BD-23", label: "Jhenaidah" },
    { value: "BD-24", label: "Joypurhat" },
    { value: "BD-29", label: "Khagrachhari" },
    { value: "BD-27", label: "Khulna" },
    { value: "BD-26", label: "Kishoreganj" },
    { value: "BD-28", label: "Kurigram" },
    { value: "BD-30", label: "Kushtia" },
    { value: "BD-31", label: "Lakshmipur" },
    { value: "BD-32", label: "Lalmonirhat" },
    { value: "BD-36", label: "Madaripur" },
    { value: "BD-37", label: "Magura" },
    { value: "BD-33", label: "Manikganj" },
    { value: "BD-39", label: "Meherpur" },
    { value: "BD-38", label: "Moulvibazar" },
    { value: "BD-35", label: "Munshiganj" },
    { value: "BD-34", label: "Mymensingh" },
    { value: "BD-48", label: "Naogaon" },
    { value: "BD-43", label: "Narail" },
    { value: "BD-40", label: "Narayanganj" },
    { value: "BD-42", label: "Narsingdi" },
    { value: "BD-44", label: "Natore" },
    { value: "BD-45", label: "Nawabganj" },
    { value: "BD-41", label: "Netrakona" },
    { value: "BD-46", label: "Nilphamari" },
    { value: "BD-47", label: "Noakhali" },
    { value: "BD-49", label: "Pabna" },
    { value: "BD-52", label: "Panchagarh" },
    { value: "BD-51", label: "Patuakhali" },
    { value: "BD-50", label: "Pirojpur" },
    { value: "BD-53", label: "Rajbari" },
    { value: "BD-54", label: "Rajshahi" },
    { value: "BD-56", label: "Rangamati" },
    { value: "BD-55", label: "Rangpur" },
    { value: "BD-58", label: "Satkhira" },
    { value: "BD-62", label: "Shariatpur" },
    { value: "BD-57", label: "Sherpur" },
    { value: "BD-59", label: "Sirajganj" },
    { value: "BD-61", label: "Sunamganj" },
    { value: "BD-60", label: "Sylhet" },
    { value: "BD-63", label: "Tangail" },
    { value: "BD-64", label: "Thakurgaon" }
];

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        console.log('[DISTRICTS_API] Request received for store ID:', params?.id);
        
        const storeId = params?.id ? parseInt(params.id) : NaN;
        if (!params?.id || isNaN(storeId)) {
            console.log('[DISTRICTS_API] Invalid store ID:', params?.id);
            return createErrorResponse(
                'Invalid store ID',
                RESPONSE_CODE.STORE_INVALID_ID,
                400
            );
        }

        console.log('[DISTRICTS_API] Authenticating request for store ID:', storeId);
        
        // Use the comprehensive authentication middleware
        const authResult = await authenticateApiRequest(request, storeId);
        if (!authResult.success) {
            console.log('[DISTRICTS_API] Authentication failed:', authResult.error);
            return createErrorResponse(
                authResult.error || 'Authentication failed', 
                authResult.code || RESPONSE_CODE.AUTHENTICATION_REQUIRED, 
                authResult.status || 401
            );
        }

        console.log('[DISTRICTS_API] Authentication successful, returning static districts data');

        // Return static Bangladesh districts data
        return createSuccessResponse(
            {
                districts: BANGLADESH_DISTRICTS,
                total: BANGLADESH_DISTRICTS.length,
            },
            RESPONSE_CODE.DISTRICT_FETCHED,
            200,
            'Districts fetched successfully'
        );

    } catch (error) {
        console.error('[DISTRICTS_API] Unexpected error:', error);
        return handleApiError(error, 'DISTRICTS_API');
    }
} 