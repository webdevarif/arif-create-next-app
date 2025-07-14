import { db } from '@/app/[locale]/lib/db';
import { nanoid } from 'nanoid';
import { sendVerificationEmail } from '@/app/[locale]/lib/mailer';

export class EmailVerificationService {
  /**
   * Generate and store verification token
   */
  static async generateVerificationToken(userId: number, email: string, username: string): Promise<{
    success: boolean;
    token?: string;
    error?: string;
  }> {
    try {
      const token = nanoid(32);
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await db.verificationToken.create({
        data: {
          identifier: email || username,
          token: token,
          expires: expires,
        }
      });

      return { success: true, token };
    } catch (error) {
      console.error('[EmailVerificationService] Error generating token:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate verification token' 
      };
    }
  }

  /**
   * Send verification email
   */
  static async sendVerificationEmail(user: {
    id: number;
    name: string;
    email: string;
    username: string;
  }): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      // Generate verification token
      const tokenResult = await this.generateVerificationToken(
        user.id, 
        user.email, 
        user.username
      );

      if (!tokenResult.success) {
        return { success: false, error: tokenResult.error };
      }

      // Construct verification link
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const verificationLink = `${baseUrl}/verify-email?token=${tokenResult.token}`;

      // Send verification email
      const emailResult = await sendVerificationEmail({
        to: user.email,
        name: user.name,
        link: verificationLink,
      });

      if (!emailResult.success) {
        // Clean up the token if email failed
        await this.deleteVerificationToken(user.email || user.username);
        return { success: false, error: emailResult.error };
      }

      return { success: true };
    } catch (error) {
      console.error('[EmailVerificationService] Error sending verification email:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to send verification email' 
      };
    }
  }

  /**
   * Verify email token
   */
  static async verifyEmailToken(token: string): Promise<{
    success: boolean;
    user?: any;
    error?: string;
    code?: string;
  }> {
    try {
      // Find the verification token
      const verificationToken = await db.verificationToken.findFirst({
        where: {
          token: token,
          expires: {
            gt: new Date()
          }
        }
      });

      if (!verificationToken) {
        return {
          success: false,
          error: 'Invalid or expired verification token',
          code: 'INVALID_TOKEN'
        };
      }

      // Find the user by identifier (email or username)
      const user = await db.user.findFirst({
        where: {
          OR: [
            { email: verificationToken.identifier },
            { username: verificationToken.identifier }
          ]
        }
      });

      if (!user) {
        return {
          success: false,
          error: 'User not found',
          code: 'USER_NOT_FOUND'
        };
      }

      // Check if email is already verified
      if (user.emailVerified) {
        // Clean up the token
        await this.deleteVerificationToken(verificationToken.identifier);
        
        return {
          success: false,
          error: 'Email is already verified',
          code: 'EMAIL_ALREADY_VERIFIED'
        };
      }

      // Use a transaction to ensure atomicity
      const result = await db.$transaction(async (tx: any) => {
        // Mark email as verified
        const updatedUser = await tx.user.update({
          where: { id: user.id },
          data: { emailVerified: new Date() }
        });

        // Delete the used verification token
        await tx.verificationToken.deleteMany({
          where: { id: verificationToken.id }
        });

        return updatedUser;
      });

      return {
        success: true,
        user: {
          id: result.id,
          name: result.name,
          username: result.username,
          email: result.email
        },
        code: 'EMAIL_VERIFIED_SUCCESS'
      };

    } catch (error) {
      console.error('[EmailVerificationService] Error verifying token:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify email',
        code: 'VERIFICATION_FAILED'
      };
    }
  }

  /**
   * Delete verification token
   */
  static async deleteVerificationToken(identifier: string): Promise<void> {
    try {
      await db.verificationToken.deleteMany({
        where: { identifier }
      });
    } catch (error) {
      console.warn('[EmailVerificationService] Failed to delete verification token:', error);
    }
  }

  /**
   * Resend verification email
   */
  static async resendVerificationEmail(identifier: string): Promise<{
    success: boolean;
    error?: string;
    message?: string;
  }> {
    try {
      // Find user by identifier
      const user = await db.user.findFirst({
        where: {
          OR: [
            { email: identifier },
            { phone: identifier },
            { username: identifier }
          ]
        }
      });

      if (!user) {
        return { success: false, error: 'User not found.' };
      }

      if (user.emailVerified) {
        return { success: false, error: 'Email is already verified.' };
      }

      if (!user.email) {
        return { success: false, error: 'User email is required to send verification email.' };
      }

      // Delete any existing verification tokens
      await this.deleteVerificationToken(user.email || user.username);

      // Send new verification email
      const result = await this.sendVerificationEmail({
        ...user,
        email: user.email, // now guaranteed to be string
      });

      if (!result.success) {
        return { success: false, error: result.error || 'Failed to send verification email.' };
      }

      return { success: true, message: 'Verification email sent.' };
    } catch (error) {
      console.error('[EmailVerificationService] Error resending verification email:', error);
      return { success: false, error: 'Failed to send verification email.' };
    }
  }
} 