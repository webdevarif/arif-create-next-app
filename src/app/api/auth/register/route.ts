import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/app/[locale]/services/external';
import { registerFormSchema } from '@/app/[locale]/types/schemas';
import { normalizePhoneNumber } from '@/app/[locale]/lib/utils';
import { StoreService } from '@/app/[locale]/services/main';

export async function POST(request: NextRequest) {
  try {
    // No authentication check here!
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

    const { name, username, email, password, phone, subscriptionPlan, website_url } = validatedFields.data;
    const normalizedPhone = normalizePhoneNumber(phone) || phone;
    
    // Check if user already exists
    const existingUser = await AuthService.userExists(email || '', username, normalizedPhone);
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
      phone: normalizedPhone,
      subscriptionPlan,
    });

    // Create a default store for the user if website_url is provided
    let store = null;
    if (website_url && user.id) {
      try {
        const storeResult = await StoreService.createStore(
          { url: website_url, name: `${name}'s Store` },
          user.id
        );
        if (storeResult.success) {
          store = storeResult.store;
        }
      } catch (error) {
        console.error('[REGISTER API] Error creating store:', error);
        // Don't fail registration if store creation fails
      }
    }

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
        },
        store: store ? {
          id: store.id,
          name: store.name,
          url: store.url,
          api_key: store.api_key
        } : null
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('[REGISTER API] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Registration failed', details: error?.message },
      { status: 500 }
    );
  }
} 