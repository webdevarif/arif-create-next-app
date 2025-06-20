import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { z } from 'zod';

const courierCheckSchema = z.object({
  phone: z.string().min(11).max(15),
  storeId: z.string().transform(val => parseInt(val)),
});

const bulkCourierCheckSchema = z.array(courierCheckSchema);

// POST /api/courier/fraud-check
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const apiKey = request.headers.get("X-API-Key");
    const session = await auth();

    let store: any = null;
    let userId: number;

    // Authentication: Either session-based or API key-based
    if (apiKey) {
      // API key authentication
      store = await db.stores.findFirst({
        where: {
          api_key: apiKey,
          is_active: true
        },
        include: {
          User: {
            select: {
              id: true
            }
          }
        }
      });

      if (!store) {
        return NextResponse.json(
          { success: false, message: "Invalid API key or store inactive" },
          { status: 401 }
        );
      }

      userId = store.User.id;
    } else if (session?.user) {
      // Session-based authentication
      userId = parseInt(session.user.id);
    } else {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    // Get BDCOURIER_API_KEY from environment
    const bdCourierApiKey = process.env.BDCOURIER_API_KEY;
    if (!bdCourierApiKey) {
      return NextResponse.json({ error: 'Courier API key not configured' }, { status: 500 });
    }

    // Check if request is bulk (array) or single (object)
    let requests: any[] = [];
    
    if (Array.isArray(body)) {
      // Bulk request
      const validatedData = bulkCourierCheckSchema.parse(body);
      requests = validatedData;
    } else {
      // Single request
      const validatedData = courierCheckSchema.parse(body);
      requests = [validatedData];
    }

    // For session-based auth, validate store ownership
    if (!apiKey && session?.user) {
      // Check if all requests are for the same store (for simplicity)
      const storeIds = Array.from(new Set(requests.map(req => req.storeId)));
      if (storeIds.length > 1) {
        return NextResponse.json({ error: 'All requests must be for the same store' }, { status: 400 });
      }

      store = await db.stores.findFirst({
        where: {
          id: storeIds[0],
          owner_id: userId,
          is_active: true
        },
        select: {
          id: true,
          api_key: true,
          url: true,
        }
      });

      if (!store) {
        return NextResponse.json({ error: 'Store not found or unauthorized' }, { status: 404 });
      }
    }

    // Process all requests
    const results = await Promise.all(
      requests.map(async (requestData) => {
        try {
          // Make request to external courier API
          const courierResponse = await fetch(
            `https://bdcourier.com/api/courier-check?phone=${requestData.phone}`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${bdCourierApiKey}`,
                'Content-Type': 'application/json',
              },
            }
          );

          if (!courierResponse.ok) {
            const errorText = await courierResponse.text();
            return {
              success: false,
              phone: requestData.phone,
              error: 'Courier API request failed',
              details: errorText,
              status: courierResponse.status
            };
          }

          // Parse and return the response
          const responseData = await courierResponse.json();
          
          // Update customer's courier_data in database
          try {
            await db.customers.updateMany({
              where: {
                phone: requestData.phone,
                store_id: requestData.storeId
              },
              data: {
                courier_data: JSON.stringify(responseData),
                updated_at: new Date()
              }
            });
            
            console.log(`[Courier API] ✅ Courier data saved to database for phone: ${requestData.phone}`);
            console.log(`[Courier API] 📊 Saved courier data:`, responseData);
          } catch (dbError) {
            console.error('Failed to update customer courier data:', dbError);
            // Don't fail the request if DB update fails
          }
          
          return {
            success: true,
            phone: requestData.phone,
            data: responseData
          };

        } catch (error) {
          return {
            success: false,
            phone: requestData.phone,
            error: error instanceof Error ? error.message : 'Unknown error'
          };
        }
      })
    );

    // Return appropriate response format
    if (requests.length === 1) {
      // Single request - return the result directly
      const result = results[0];
      if (result.success) {
        return NextResponse.json(result.data);
      } else {
        return NextResponse.json(
          { error: result.error, details: result.details },
          { status: result.status || 500 }
        );
      }
    } else {
      // Bulk request - return array of results
      const successful = results.filter(r => r.success);
      const failed = results.filter(r => !r.success);

      return NextResponse.json({
        success: true,
        summary: {
          total: results.length,
          successful: successful.length,
          failed: failed.length
        },
        results: results
      });
    }

  } catch (error) {
    console.error('Courier check error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Invalid request data', 
        details: error.errors 
      }, { status: 400 });
    }

    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
} 