import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { z } from 'zod';

const updateStoreSchema = z.object({
  name: z.string().min(3).max(100).optional(),
  url: z.string().url().optional(),
  username: z.string().min(3).max(50).optional(),
  is_active: z.boolean().optional(),
  is_verified: z.boolean().optional(),
});

// GET single store by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    console.log("Starting store fetch...")
    const session = await auth();
    console.log("Auth session:", {
      hasSession: !!session,
      userId: session?.user?.id,
      userEmail: session?.user?.email
    })

    if (!session?.user) {
      console.log("No session or user found")
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log("Fetching store:", {
      storeId: params.id,
      userId: session.user.id,
      params
    })

    // First check if store exists without owner check
    const storeExists = await db.stores.findUnique({
      where: {
        id: parseInt(params.id),
      },
    });

    console.log("Store exists check:", storeExists)

    if (!storeExists) {
      console.log("Store not found in database")
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    // Then check if user owns the store
    const store = await db.stores.findFirst({
      where: {
        id: parseInt(params.id),
        owner_id: parseInt(session.user.id),
      },
      select: {
        id: true,
        name: true,
        url: true,
        api_key: true,
        owner_id: true,
        created_at: true,
        updated_at: true,
      }
    });

    console.log("Store with owner check:", {
      found: !!store,
      storeId: store?.id,
      ownerId: store?.owner_id,
      hasApiKey: !!store?.api_key,
      hasUrl: !!store?.url
    })

    if (!store) {
      console.log("Store found but user is not owner")
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    return NextResponse.json(store);
  } catch (error) {
    console.error('Store GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT update store
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateStoreSchema.parse(body);

    // Check if store exists and belongs to user
    const existingStore = await db.stores.findFirst({
      where: {
        id: parseInt(params.id),
        owner_id: parseInt(session.user.id),
      },
    });

    if (!existingStore) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    // If updating URL or username, check for duplicates
    if (validatedData.url || validatedData.username) {
      const duplicateStore = await db.stores.findFirst({
        where: {
          OR: [
            { url: validatedData.url },
            { username: validatedData.username },
          ],
          NOT: {
            id: parseInt(params.id),
          },
        },
      });

      if (duplicateStore) {
        return NextResponse.json(
          { error: 'Store URL or username already exists' },
          { status: 400 }
        );
      }
    }

    const updatedStore = await db.stores.update({
      where: {
        id: parseInt(params.id),
      },
      data: validatedData,
    });

    return NextResponse.json(updatedStore);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Store PUT error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE store
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if store exists and belongs to user
    const existingStore = await db.stores.findFirst({
      where: {
        id: parseInt(params.id),
        owner_id: parseInt(session.user.id),
      },
    });

    if (!existingStore) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    await db.stores.delete({
      where: {
        id: parseInt(params.id),
      },
    });

    return NextResponse.json({ message: 'Store deleted successfully' });
  } catch (error) {
    console.error('Store DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 