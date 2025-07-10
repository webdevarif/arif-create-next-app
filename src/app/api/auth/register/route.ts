import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/services/external';
import { registerFormSchema } from '@/types/schemas';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate the request body
    const validatedFields = registerFormSchema.safeParse(body);
    
    if (!validatedFields.success) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid registration data',
          details: validatedFields.error.errors 
        },
        { status: 400 }
      );
    }

    const { name, username, email, password, phone, subscriptionPlan } = validatedFields.data;
    
    console.log('Registration request:', { name, username, email, phone, subscriptionPlan }); // Debug log

    // Check if user already exists
    const existingUser = await AuthService.userExists(email || '', username, phone);
    if (existingUser) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'User already exists with this email, username, or phone number' 
        },
        { status: 409 }
      );
    }

    // Create the user
    const user = await AuthService.createUser({
      name,
      username,
      email: email || '',
      password,
      phone,
      subscriptionPlan,
    });

    return NextResponse.json(
      { 
        success: true, 
        message: 'User created successfully',
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
          role: user.role
        }
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('[REGISTER API] Error:', error);
    
    // Handle specific database errors
    if (error.message?.includes('Unique constraint')) {
      if (error.message.includes('username')) {
        return NextResponse.json(
          { success: false, error: 'Username already exists' },
          { status: 409 }
        );
      } else if (error.message.includes('email')) {
        return NextResponse.json(
          { success: false, error: 'Email already exists' },
          { status: 409 }
        );
      } else if (error.message.includes('phone')) {
        return NextResponse.json(
          { success: false, error: 'Phone number already exists' },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { 
        success: false, 
        error: 'Registration failed. Please try again.' 
      },
      { status: 500 }
    );
  }
} 