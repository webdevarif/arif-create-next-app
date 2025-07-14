import { NextRequest, NextResponse } from 'next/server';
import { loginFormSchema } from '@/app/[locale]/types/schemas';
import { AuthService } from '@/app/[locale]/services/external';
import { PasswordUtils } from '@/app/[locale]/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate the request body
    const validatedFields = loginFormSchema.safeParse(body);
    
    if (!validatedFields.success) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid login data',
          code: 'INVALID_DATA'
        },
        { status: 400 }
      );
    }

    const { username, password } = validatedFields.data;
    
    // Get user from database
    const user = await AuthService.getUserByIdentifier(username);

    if (!user) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid username or password',
          code: 'INVALID_CREDENTIALS'
        },
        { status: 401 }
      );
    }

    if (!(user as any).password) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid username or password',
          code: 'INVALID_CREDENTIALS'
        },
        { status: 401 }
      );
    }

    // Verify password
    const passwordsMatch = await PasswordUtils.comparePassword(password, (user as any).password);

    if (!passwordsMatch) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid username or password',
          code: 'INVALID_CREDENTIALS'
        },
        { status: 401 }
      );
    }

    // Check if user is active
    if (!user.is_active) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Account is inactive. Please contact support.',
          code: 'AC_INACTIVE'
        },
        { status: 403 }
      );
    }

    // Check if email is verified
    if (!user.emailVerified) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Please verify your email address before logging in. Check your inbox for a verification link.',
          code: 'AC_NOT_VERIFIED'
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
          role: user.role
        }
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('[LOGIN API] Error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Login failed. Please try again.',
        code: 'LOGIN_FAILED'
      },
      { status: 500 }
    );
  }
} 