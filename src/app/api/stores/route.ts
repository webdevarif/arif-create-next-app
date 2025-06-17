// src/app/api/stores/route.ts

/* GET ALL STORES BY USER 
    get method and will return all stores of current logged in user
    it will be protected route and will use auth middleware
    it will return 200 status code and will return all stores of current logged in user
    it will return 401 status code if user is not logged in
    it will return 403 status code if user is not authorized to access this route
    it will return 500 status code if there is an error
*/ 
/*
    GET STORE BY ID
    get method and will return a single store by id
    also need logged in user to access this route
*/ 

/*
    CREATE STORE
    post method and will create a new store
    one store url can be created by one user only
    it will be protected route and will use auth middleware
    it will return 201 status code and will return the created store
    it will return 401 status code if user is not logged in
    it will return 403 status code if user is not authorized to access this route
    it will return 500 status code if there is an error
*/ 

/*
    UPDATE STORE
    put method and will update a store
    it will be protected route and will use auth middleware
    it will return 200 status code and will return the updated store
    it will return 401 status code if user is not logged in
    it will return 403 status code if user is not authorized to access this route
    it will return 500 status code if there is an error
*/ 
/*
    DELETE STORE
    delete method and will delete a store
    only store owner can delete their own store
    it will be protected route and will use auth middleware
    it will return 200 status code and will return the deleted store
    it will return 401 status code if user is not logged in
    it will return 403 status code if user is not authorized to access this route
    it will return 500 status code if there is an error
*/ 

/*
    GET STORE API KEY BY AUTHENTICATION
    get method and will return a store api key by authentication
    user need username and password to access this route or authentication token
    from outside of the app we can use this route to get store api key but needs to be authenticated
*/ 

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { z } from 'zod';

// Validation schemas
const createStoreSchema = z.object({
  name: z.string().min(3).max(100),
  url: z.string().url(),
  username: z.string().min(3).max(50),
});

const updateStoreSchema = z.object({
  name: z.string().min(3).max(100).optional(),
  url: z.string().url().optional(),
  username: z.string().min(3).max(50).optional(),
  is_active: z.boolean().optional(),
  is_verified: z.boolean().optional(),
});

// GET all stores for current user
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Return all stores for user
    const stores = await db.stores.findMany({
      where: {
        owner_id: parseInt(session.user.id),
      },
    });

    return NextResponse.json(stores);
  } catch (error) {
    console.error('Store GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST create new store
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createStoreSchema.parse(body);

    // Check if store URL or username already exists
    const existingStore = await db.stores.findFirst({
      where: {
        OR: [
          { url: validatedData.url },
          { username: validatedData.username },
        ],
      },
    });

    if (existingStore) {
      return NextResponse.json(
        { error: 'Store URL or username already exists' },
        { status: 400 }
      );
    }

    // Generate API key (you might want to use a more secure method)
    const apiKey = `fc_${Math.random().toString(36).substring(2)}_${Date.now()}`;

    const store = await db.stores.create({
      data: {
        ...validatedData,
        owner_id: parseInt(session.user.id),
        api_key: apiKey,
      },
    });

    return NextResponse.json(store, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Store POST error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT update store
export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get('id');

    if (!storeId) {
      return NextResponse.json({ error: 'Store ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const validatedData = updateStoreSchema.parse(body);

    // Check if store exists and belongs to user
    const existingStore = await db.stores.findFirst({
      where: {
        id: parseInt(storeId),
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
            id: parseInt(storeId),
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
        id: parseInt(storeId),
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
export async function DELETE(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get('id');

    if (!storeId) {
      return NextResponse.json({ error: 'Store ID is required' }, { status: 400 });
    }

    // Check if store exists and belongs to user
    const existingStore = await db.stores.findFirst({
      where: {
        id: parseInt(storeId),
        owner_id: parseInt(session.user.id),
      },
    });

    if (!existingStore) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    await db.stores.delete({
      where: {
        id: parseInt(storeId),
      },
    });

    return NextResponse.json({ message: 'Store deleted successfully' });
  } catch (error) {
    console.error('Store DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// GET store API key by authentication
export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');
    const password = searchParams.get('password');

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    // Find store by username
    const store = await db.stores.findFirst({
      where: {
        username: username,
      },
      include: {
        User: true,
      },
    });

    if (!store) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Verify password (you should use proper password hashing)
    if (store.User.password !== password) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    return NextResponse.json({ api_key: store.api_key });
  } catch (error) {
    console.error('Store API key error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}







