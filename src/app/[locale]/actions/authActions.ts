'use server';

import { AuthService } from '@/app/[locale]/services/external';
import { StoreUtils } from '@/app/[locale]/services/core';
import { PasswordUtils } from '@/app/[locale]/lib/utils';
import { loginFormSchema, registerFormSchema } from '@/app/[locale]/types/schemas';
import { LoginFormSchemaType, RegisterFormSchemaType } from '@/app/[locale]/types';
import { revalidatePath } from 'next/cache';
import { EmailVerificationService } from '@/app/[locale]/services/auth';
import { UpdateUserProfileData, UserUpdateResult, ChangeUserPasswordData, PasswordChangeResult, PlanChangeResult } from '@/app/[locale]/types/core';
import { PlanChangeRequestService } from '@/app/[locale]/services/planChangeRequest';

// Validation functions for uniqueness checks
export async function checkUsernameUnique(username: string): Promise<{ exists: boolean }> {
  if (!username) return { exists: false };
  const user = await AuthService.userExists('', username, '');
  return { exists: !!user };
}

export async function checkEmailUnique(email: string): Promise<{ exists: boolean }> {
  if (!email) return { exists: false };
  const user = await AuthService.userExists(email, '', '');
  return { exists: !!user };
}

export async function checkPhoneUnique(phone: string): Promise<{ exists: boolean }> {
  if (!phone) return { exists: false };
  const user = await AuthService.userExists('', '', phone);
  return { exists: !!user };
}

export async function checkWebsiteUnique(url: string): Promise<{ exists: boolean }> {
  if (!url) return { exists: false };
  const store = await StoreUtils.storeExistsByDomain(url);
  return { exists: !!store };
}

// Login action
export async function loginAction(
  credentials: LoginFormSchemaType
): Promise<{
  success: boolean;
  error?: string;
  code?: string;
  message?: string;
  user?: any;
}> {
  try {
    // Validate the credentials
    const validatedFields = loginFormSchema.safeParse(credentials);
    
    if (!validatedFields.success) {
      return {
        success: false,
        error: 'Invalid login data',
        code: 'INVALID_DATA'
      };
    }

    const { username, password } = validatedFields.data;
    
    // Get user from database
    const user = await AuthService.getUserByIdentifier(username);

    if (!user) {
      return {
        success: false,
        error: 'Invalid username or password',
        code: 'INVALID_CREDENTIALS'
      };
    }

    if (!(user as any).password) {
      return {
        success: false,
        error: 'Invalid username or password',
        code: 'INVALID_CREDENTIALS'
      };
    }

    // Verify password
    const passwordsMatch = await PasswordUtils.comparePassword(password, (user as any).password);

    if (!passwordsMatch) {
      return {
        success: false,
        error: 'Invalid username or password',
        code: 'INVALID_CREDENTIALS'
      };
    }

    // Check if user is active
    if (!user.is_active) {
      return {
        success: false,
        error: 'Account is inactive. Please contact support.',
        code: 'AC_INACTIVE'
      };
    }

    // Check if email is verified
    if (!user.emailVerified) {
      return {
        success: false,
        error: 'Please verify your email address before logging in. Check your inbox for a verification link.',
        code: 'AC_NOT_VERIFIED'
      };
    }

    return {
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role
      }
    };

  } catch (error: any) {
    console.error('[LOGIN ACTION] Error:', error);
    
    return {
      success: false,
      error: 'Login failed. Please try again.',
      code: 'LOGIN_FAILED'
    };
  }
}

// Register action
export async function registerAction(
  data: RegisterFormSchemaType
): Promise<{
  success: boolean;
  error?: string;
  code?: string;
  message?: string;
  user?: any;
}> {
  try {
    // Validate the registration data
    const validatedFields = registerFormSchema.safeParse(data);
    
    if (!validatedFields.success) {
      return {
        success: false,
        error: 'Invalid registration data',
        code: 'INVALID_DATA'
      };
    }

    const {
      name,
      username,
      email,
      phone,
      password,
      website_url,
      subscriptionPlan
    } = validatedFields.data;

    // Check if user already exists
    const existingUser = await AuthService.userExists(email, username, phone);
    
    if (existingUser) {
      return {
        success: false,
        error: 'User already exists with this email, username, or phone number',
        code: 'USER_EXISTS'
      };
    }

    // Check if website URL is already taken (if provided)
    if (website_url) {
      const existingStore = await StoreUtils.storeExistsByDomain(website_url);
      if (existingStore) {
        return {
          success: false,
          error: 'A store with this website URL already exists',
          code: 'WEBSITE_EXISTS'
        };
      }
    }

    // Create the user with subscription plan
    const user = await AuthService.createUser({
      name,
      username,
      email,
      phone,
      password,
      subscriptionPlan,
    });

    if (!user) {
      return {
        success: false,
        error: 'Failed to create user account',
        code: 'USER_CREATION_FAILED'
      };
    }

    // Send verification email using the service
    try {
      const emailResult = await EmailVerificationService.sendVerificationEmail({
        id: user.id || 0,
        name: user.name,
        email: user.email || '',
        username: user.username,
      });

      if (!emailResult.success) {
        console.error('[REGISTER ACTION] Failed to send verification email:', emailResult.error);
        // Don't fail registration if email fails, but log it
      }
    } catch (emailError) {
      console.error('[REGISTER ACTION] Email verification setup failed:', emailError);
      // Don't fail registration if email setup fails
    }

    // Create default store if website URL is provided
    if (website_url && user.id) {
      try {
        // Use the main service to create store
        const { StoreService } = await import('@/app/[locale]/services/main');
        await StoreService.createStore({
          name: `${name}'s Store`,
          url: website_url,
        }, user.id);
      } catch (storeError) {
        console.error('[REGISTER ACTION] Store creation failed:', storeError);
        // Don't fail registration if store creation fails
      }
    }

    // Create subscription request if selected plan is not FREE
    if (subscriptionPlan && subscriptionPlan !== 'FREE' && user.id) {
      try {
        await PlanChangeRequestService.createRequest({
          userId: user.id,
          currentPlan: 'FREE',
          requestedPlan: subscriptionPlan,
          requestType: 'upgrade',
          reason: 'New user registration with paid plan',
          additionalNotes: `User selected ${subscriptionPlan} plan during registration`,
          language: 'en', // You can make this dynamic based on locale
        });
        console.log(`[REGISTER ACTION] Subscription request created for ${subscriptionPlan} plan`);
      } catch (requestError) {
        console.error('[REGISTER ACTION] Subscription request creation failed:', requestError);
        // Don't fail registration if subscription request fails
      }
    }

    // Revalidate relevant paths
    revalidatePath('/dashboard');
    revalidatePath('/register');

    return {
      success: true,
      message: 'Registration successful! Please check your email to verify your account.',
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role
      }
    };

  } catch (error: any) {
    console.error('[REGISTER ACTION] Error:', error);
    
    return {
      success: false,
      error: 'Registration failed. Please try again.',
      code: 'REGISTRATION_FAILED'
    };
  }
} 

/**
 * Resend verification email action
 */
export async function resendVerificationEmailAction(identifier: string) {
  try {
    const result = await EmailVerificationService.resendVerificationEmail(identifier);
    return result;
  } catch (error) {
    console.error('[RESEND VERIFICATION] Error:', error);
    return { success: false, error: 'Failed to send verification email.' };
  }
} 

// Settings Actions
export async function updateProfileAction(data: UpdateUserProfileData): Promise<UserUpdateResult> {
  try {
    console.log('[UPDATE PROFILE ACTION] Starting with data:', data);
    
    const { auth } = await import('@/app/[locale]/lib/auth');
    const { AuthService } = await import('@/app/[locale]/services/external');
    const { updateProfileSchema } = await import('@/app/[locale]/types/schemas');

    const session = await auth();
    console.log('[UPDATE PROFILE ACTION] Session:', session?.user?.id);
    
    if (!session?.user?.id) {
      console.log('[UPDATE PROFILE ACTION] No session or user ID');
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    console.log('[UPDATE PROFILE ACTION] Validating data...');
    const validatedData = updateProfileSchema.parse(data);
    console.log('[UPDATE PROFILE ACTION] Validated data:', validatedData);

    console.log('[UPDATE PROFILE ACTION] Calling AuthService...');
    const result = await AuthService.updateUserProfile(parseInt(session.user.id), validatedData);
    console.log('[UPDATE PROFILE ACTION] AuthService result:', result);

    if (result.success) {
      console.log('[UPDATE PROFILE ACTION] Success, revalidating path...');
      revalidatePath('/settings');
      return result;
    } else {
      console.log('[UPDATE PROFILE ACTION] AuthService returned error:', result.error);
      return result;
    }

  } catch (error: any) {
    console.error('[UPDATE PROFILE ACTION] Error:', error);
    console.error('[UPDATE PROFILE ACTION] Error stack:', error?.stack);
    
    if (error?.name === 'ZodError') {
      return {
        success: false,
        error: error.errors[0].message
      };
    }

    return {
      success: false,
      error: 'Failed to update profile: ' + (error?.message || 'Unknown error')
    };
  }
}

export async function changePasswordAction(data: ChangeUserPasswordData): Promise<PasswordChangeResult> {
  try {
    const { auth } = await import('@/app/[locale]/lib/auth');
    const { AuthService } = await import('@/app/[locale]/services/external');
    const { changePasswordSchema } = await import('@/app/[locale]/types/schemas');

    const session = await auth();
    
    if (!session?.user?.id) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    const validatedData = changePasswordSchema.parse(data);

    const result = await AuthService.changeUserPassword(parseInt(session.user.id), validatedData);

    if (result.success) {
      revalidatePath('/settings');
      return result;
    } else {
      return result;
    }

  } catch (error: any) {
    console.error('[CHANGE PASSWORD ACTION] Error:', error);
    
    if (error?.name === 'ZodError') {
      return {
        success: false,
        error: error.errors[0].message
      };
    }

    return {
      success: false,
      error: 'Failed to change password'
    };
  }
}

export async function changePlanAction(data: {
  plan: 'FREE' | 'BASIC' | 'PRO' | 'ENTERPRISE';
}): Promise<PlanChangeResult> {
  try {
    const { auth } = await import('@/app/[locale]/lib/auth');
    const { AuthService } = await import('@/app/[locale]/services/external');
    const { changePlanSchema } = await import('@/app/[locale]/types/schemas');

    const session = await auth();
    
    if (!session?.user?.id) {
      return {
        success: false,
        error: 'Unauthorized'
      };
    }

    const validatedData = changePlanSchema.parse(data);

    const result = await AuthService.changeUserPlan(parseInt(session.user.id), validatedData.plan);

    if (result.success) {
      revalidatePath('/settings');
      return result;
    } else {
      return result;
    }

  } catch (error: any) {
    console.error('[CHANGE PLAN ACTION] Error:', error);
    
    if (error?.name === 'ZodError') {
      return {
        success: false,
        error: error.errors[0].message
      };
    }

    return {
      success: false,
      error: 'Failed to change plan'
    };
  }
} 