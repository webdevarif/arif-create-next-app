import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/[locale]/lib/auth';
import { StoreService } from '@/app/[locale]/services/main';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const storeId = parseInt(id, 10);
    const ownerId = parseInt(session.user.id, 10);

    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    if (!store) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    // Get store settings from WordPress
    const settingsResult = await StoreService.getStoreSettings(storeId);
    
    if (settingsResult.success) {
      return NextResponse.json({
        success: true,
        settings: settingsResult.data || {
          phone_otp: [],
          order_limit: 86400,
        }
      });
    } else {
      // Return default settings if WordPress settings fetch fails
      return NextResponse.json({
        success: true,
        settings: {
          phone_otp: [],
          order_limit: 86400,
        }
      });
    }
  } catch (error) {
    console.error('Error fetching store settings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const storeId = parseInt(id, 10);
    const ownerId = parseInt(session.user.id, 10);
    const body = await request.json();

    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    if (!store) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    // Handle different types of updates
    if (body.phone_otp !== undefined || body.order_limit !== undefined) {
      // This is a WordPress settings update
      const settingsData: any = {};
      if (body.phone_otp !== undefined) settingsData.phone_otp = body.phone_otp;
      if (body.order_limit !== undefined) settingsData.order_limit = body.order_limit;
      
      const result = await StoreService.updateStoreSettings(storeId, settingsData);
      
      if (result.success) {
        return NextResponse.json({
          success: true,
          message: 'Settings updated successfully'
        });
      } else {
        return NextResponse.json(
          { error: result.error || 'Failed to update settings' },
          { status: 400 }
        );
      }
    } else {
      // This is a store information or courier configuration update
      const updateData: any = {};
      
      // Store information fields
      if (body.name !== undefined) updateData.name = body.name;
      if (body.url !== undefined) updateData.url = body.url;
      
      // Courier configuration fields
      if (body.steadfast_apikey !== undefined) updateData.steadfast_apikey = body.steadfast_apikey;
      if (body.steadfast_secretkey !== undefined) updateData.steadfast_secretkey = body.steadfast_secretkey;
      if (body.pathao_client_id !== undefined) updateData.pathao_client_id = body.pathao_client_id;
      if (body.pathao_client_secret !== undefined) updateData.pathao_client_secret = body.pathao_client_secret;
      if (body.pathao_grant_type !== undefined) updateData.pathao_grant_type = body.pathao_grant_type;
      if (body.pathao_username !== undefined) updateData.pathao_username = body.pathao_username;
      if (body.pathao_password !== undefined) updateData.pathao_password = body.pathao_password;

      // Update the store using the correct method signature
      const result = await StoreService.updateStore(storeId, updateData, ownerId);

      if (result.success) {
        return NextResponse.json({
          success: true,
          store: result.store
        });
      } else {
        return NextResponse.json(
          { error: result.error || 'Failed to update store' },
          { status: 400 }
        );
      }
    }
  } catch (error) {
    console.error('Error updating store settings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 