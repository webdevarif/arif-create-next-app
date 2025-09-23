import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/app/[locale]/lib/db';
import { PasswordUtils } from '@/app/[locale]/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, username, email, phone, password } = body;

    // Validate required fields
    if (!name || !username || !email || !phone || !password) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await db.user.findFirst({
      where: {
        OR: [
          { email },
          { username },
          { phone }
        ]
      }
    });

    if (existingUser) {
      return NextResponse.json(
        { message: 'User already exists with this email, username, or phone' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await PasswordUtils.hashPassword(password);

    // Create user
    const user = await db.user.create({
      data: {
        name,
        username,
        email,
        phone,
        password: hashedPassword,
        emailVerified: new Date(), // For demo purposes, auto-verify email
        phoneVerified: new Date(), // For demo purposes, auto-verify phone
      }
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(
      { message: 'User created successfully', user: userWithoutPassword },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
