import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyPassword, hashPassword } from "@/lib/auth"
import { generateApiKey } from "@/lib/utils"

export async function POST(req: Request) {
  try {
    const { url, username, password } = await req.json();

    // Validate input
    if (!url || !username || !password) {
      return NextResponse.json(
        { error: { code: 'INVALID_REQUEST', message: 'Missing required fields' } },
        { status: 400 }
      );
    }

    // Find user and verify credentials
    const user = await db.user.findFirst({
      where: { username }
    });

    if (!user) {
      return NextResponse.json(
        { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid username or password' } },
        { status: 401 }
      );
    }

    // Verify password
    const isValid = await verifyPassword(password, user.password || '');
    if (!isValid) {
      return NextResponse.json(
        { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid username or password' } },
        { status: 401 }
      );
    }

    // Find store
    let store = await db.stores.findFirst({
      where: {
        url: url,
        username: username,
      },
    });

    // If store doesn't exist, create it
    if (!store) {
      // Hash password for store
      const hashedPassword = await hashPassword(password);

      // Create store
      store = await db.stores.create({
        data: {
          url,
          name: new URL(url).hostname.replace('www.', ''),
          username,
          password: hashedPassword,
          is_verified: false,
          owner_id: user.id,
          api_key: generateApiKey(),
          is_active: true
        }
      });

      return NextResponse.json({
        api_key: store.api_key,
        store_id: store.id,
        is_verified: store.is_verified,
        is_new: true
      });
    }

    // Generate new API key
    const apiKey = generateApiKey();

    // Update store with new API key
    await db.stores.update({
      where: { id: store.id },
      data: { api_key: apiKey },
    });

    return NextResponse.json({
      api_key: apiKey,
      store_id: store.id,
      is_verified: store.is_verified,
      is_new: false
    });
  } catch (error) {
    console.error('Store connection error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
} 