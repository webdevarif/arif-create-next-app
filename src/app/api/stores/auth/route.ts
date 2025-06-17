import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET store API key by authentication
export async function GET(request: Request) {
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