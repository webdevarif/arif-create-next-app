import { db } from "@/lib/db";
import { z } from "zod";
import { validatePhoneNumber } from "@/lib/phone-validation";

// OTP validation schema
const sendOTPSchema = z.object({
  phone: z.string().refine((phone) => validatePhoneNumber(phone).isValid, {
    message: "Invalid phone number format"
  }),
  purpose: z.string().min(1, "Purpose is required"),
  storeId: z.number().optional(),
});

const verifyOTPSchema = z.object({
  phone: z.string().refine((phone) => validatePhoneNumber(phone).isValid, {
    message: "Invalid phone number format"
  }),
  code: z.string().length(6, "OTP code must be 6 digits"),
  purpose: z.string().min(1, "Purpose is required"),
});

export interface OTPSendResult {
  success: boolean;
  message: string;
  error?: string;
  otpId?: number;
  expiresAt?: Date;
}

export interface OTPVerifyResult {
  success: boolean;
  message: string;
  error?: string;
  isValid?: boolean;
}

export class OTPService {
  private static readonly OTP_EXPIRY_MINUTES = 5;
  private static readonly RATE_LIMIT_SECONDS = 10;
  private static readonly MAX_ATTEMPTS = 3;

  /**
   * Check if Prisma client is properly initialized
   */
  private static isPrismaReady(): boolean {
    return db && typeof db === 'object' && 'oTP' in db;
  }

  /**
   * Generate a random 6-digit OTP code
   */
  private static generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Format phone number for SMS API
   */
  private static formatPhoneNumber(phone: string): string {
    // Remove any non-digit characters except +
    let cleaned = phone.replace(/[^\d+]/g, '');
    
    // If it starts with +880, keep it as is
    if (cleaned.startsWith('+880')) {
      return cleaned;
    }
    
    // If it starts with 880, add +
    if (cleaned.startsWith('880')) {
      return '+' + cleaned;
    }
    
    // If it starts with 0, replace with +880
    if (cleaned.startsWith('0')) {
      return '+880' + cleaned.substring(1);
    }
    
    // If it's 11 digits and doesn't start with 0, add +880
    if (cleaned.length === 11 && !cleaned.startsWith('0')) {
      return '+880' + cleaned;
    }
    
    // Return as is if it already has +
    if (cleaned.startsWith('+')) {
      return cleaned;
    }
    
    // Default: add +880
    return '+880' + cleaned;
  }

  /**
   * Send SMS via BulkSMSBd API
   */
  private static async sendSMS(phone: string, message: string): Promise<boolean> {
    try {
      const apiKey = process.env.BULKSMS_API_KEY;
      const senderId = process.env.BULKSMS_SENDER_ID;

      if (!apiKey || !senderId) {
        console.error("BulkSMS API credentials not configured");
        return false;
      }

      // Format phone number for API
      const formattedPhone = this.formatPhoneNumber(phone);

      // Build URL with query parameters for GET request
      const url = new URL("http://bulksmsbd.net/api/smsapi");
      url.searchParams.append("api_key", apiKey);
      url.searchParams.append("type", "text");
      url.searchParams.append("number", formattedPhone);
      url.searchParams.append("senderid", senderId);
      url.searchParams.append("message", message);

      console.log("Sending SMS to:", formattedPhone);
      console.log("SMS URL:", url.toString());

      const response = await fetch(url.toString(), {
        method: 'GET',
      });

      if (!response.ok) {
        console.error("SMS API request failed:", response.status, response.statusText);
        return false;
      }

      const result = await response.json();
      console.log("SMS API response:", result);

      // Check if SMS was sent successfully based on the actual API response format
      return result.response_code === 202 && result.success_message && !result.error_message;
    } catch (error) {
      console.error("Error sending SMS:", error);
      return false;
    }
  }

  /**
   * Check if phone number is rate limited (can only send OTP every 10 seconds)
   */
  private static async isRateLimited(phone: string, purpose: string): Promise<boolean> {
    if (!this.isPrismaReady()) {
      console.warn("Prisma client not ready, skipping rate limit check");
      return false;
    }

    try {
      const recentOTP = await db.oTP.findFirst({
        where: {
          phone,
          purpose,
          created_at: {
            gte: new Date(Date.now() - this.RATE_LIMIT_SECONDS * 1000)
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      });

      return !!recentOTP;
    } catch (error) {
      console.error("Error checking rate limit:", error);
      return false;
    }
  }

  /**
   * Clean up expired OTPs
   */
  private static async cleanupExpiredOTPs(): Promise<void> {
    if (!this.isPrismaReady()) {
      console.warn("Prisma client not ready, skipping cleanup");
      return;
    }

    try {
      await db.oTP.deleteMany({
        where: {
          expires_at: {
            lt: new Date()
          }
        }
      });
    } catch (error) {
      console.error("Error cleaning up expired OTPs:", error);
    }
  }

  /**
   * Send OTP to phone number
   */
  static async sendOTP(data: z.infer<typeof sendOTPSchema>): Promise<OTPSendResult> {
    try {
      // Validate input
      const validation = sendOTPSchema.safeParse(data);
      if (!validation.success) {
        return {
          success: false,
          message: "Invalid input data",
          error: validation.error.errors[0].message
        };
      }

      const { phone, purpose, storeId } = validation.data;

      // Check if Prisma is ready
      if (!this.isPrismaReady()) {
        return {
          success: false,
          message: "Database not ready. Please run 'npx prisma generate' and restart the server.",
          error: "DATABASE_NOT_READY"
        };
      }

      // Check rate limiting
      if (await this.isRateLimited(phone, purpose)) {
        return {
          success: false,
          message: `Please wait ${this.RATE_LIMIT_SECONDS} seconds before requesting another OTP`,
          error: "RATE_LIMITED"
        };
      }

      // Clean up expired OTPs
      await this.cleanupExpiredOTPs();

      // Generate OTP
      const otpCode = this.generateOTP();
      const expiresAt = new Date(Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000);

      // Save OTP to database
      const otp = await db.oTP.create({
        data: {
          phone,
          code: otpCode,
          purpose,
          expires_at: expiresAt,
          store_id: storeId,
          max_attempts: this.MAX_ATTEMPTS
        }
      });

      // Prepare SMS message
      const message = `Your OTP code is: ${otpCode}. Valid for ${this.OTP_EXPIRY_MINUTES} minutes. Do not share this code with anyone.`;

      // Send SMS
      const smsSent = await this.sendSMS(phone, message);

      if (!smsSent) {
        // If SMS failed, delete the OTP record
        await db.oTP.delete({
          where: { id: otp.id }
        });

        return {
          success: false,
          message: "Failed to send SMS. Please try again later.",
          error: "SMS_SEND_FAILED"
        };
      }

      return {
        success: true,
        message: `OTP sent successfully to ${phone}`,
        otpId: otp.id,
        expiresAt: expiresAt
      };

    } catch (error) {
      console.error("Error sending OTP:", error);
      return {
        success: false,
        message: "An error occurred while sending OTP",
        error: "INTERNAL_ERROR"
      };
    }
  }

  /**
   * Verify OTP code
   */
  static async verifyOTP(data: z.infer<typeof verifyOTPSchema>): Promise<OTPVerifyResult> {
    try {
      // Validate input
      const validation = verifyOTPSchema.safeParse(data);
      if (!validation.success) {
        return {
          success: false,
          message: "Invalid input data",
          error: validation.error.errors[0].message
        };
      }

      const { phone, code, purpose } = validation.data;

      // Check if Prisma is ready
      if (!this.isPrismaReady()) {
        return {
          success: false,
          message: "Database not ready. Please run 'npx prisma generate' and restart the server.",
          error: "DATABASE_NOT_READY",
          isValid: false
        };
      }

      // Find the most recent valid OTP for this phone and purpose
      const otp = await db.oTP.findFirst({
        where: {
          phone,
          purpose,
          expires_at: {
            gt: new Date()
          },
          is_used: false,
          attempts: {
            lt: this.MAX_ATTEMPTS
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      });

      if (!otp) {
        return {
          success: false,
          message: "Invalid or expired OTP",
          error: "OTP_NOT_FOUND",
          isValid: false
        };
      }

      // Increment attempts
      await db.oTP.update({
        where: { id: otp.id },
        data: {
          attempts: otp.attempts + 1
        }
      });

      // Check if code matches
      if (otp.code !== code) {
        const remainingAttempts = this.MAX_ATTEMPTS - (otp.attempts + 1);
        
        if (remainingAttempts <= 0) {
          // Mark OTP as used if max attempts reached
          await db.oTP.update({
            where: { id: otp.id },
            data: {
              is_used: true,
              used_at: new Date()
            }
          });

          return {
            success: false,
            message: "Maximum attempts reached. Please request a new OTP.",
            error: "MAX_ATTEMPTS_REACHED",
            isValid: false
          };
        }

        return {
          success: false,
          message: `Invalid OTP. ${remainingAttempts} attempts remaining.`,
          error: "INVALID_CODE",
          isValid: false
        };
      }

      // Mark OTP as used
      await db.oTP.update({
        where: { id: otp.id },
        data: {
          is_used: true,
          used_at: new Date()
        }
      });

      return {
        success: true,
        message: "OTP verified successfully",
        isValid: true
      };

    } catch (error) {
      console.error("Error verifying OTP:", error);
      return {
        success: false,
        message: "An error occurred while verifying OTP",
        error: "INTERNAL_ERROR",
        isValid: false
      };
    }
  }

  /**
   * Get OTP status for a phone number
   */
  static async getOTPStatus(phone: string, purpose: string): Promise<{
    canSend: boolean;
    timeRemaining: number;
    lastSentAt?: Date;
  }> {
    try {
      if (!this.isPrismaReady()) {
        console.warn("Prisma client not ready, returning default status");
        return {
          canSend: true,
          timeRemaining: 0
        };
      }

      const recentOTP = await db.oTP.findFirst({
        where: {
          phone,
          purpose,
          created_at: {
            gte: new Date(Date.now() - this.RATE_LIMIT_SECONDS * 1000)
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      });

      if (!recentOTP) {
        return {
          canSend: true,
          timeRemaining: 0
        };
      }

      const timeElapsed = Date.now() - recentOTP.created_at.getTime();
      const timeRemaining = Math.max(0, this.RATE_LIMIT_SECONDS * 1000 - timeElapsed);

      return {
        canSend: timeRemaining === 0,
        timeRemaining: Math.ceil(timeRemaining / 1000),
        lastSentAt: recentOTP.created_at
      };
    } catch (error) {
      console.error("Error getting OTP status:", error);
      return {
        canSend: false,
        timeRemaining: this.RATE_LIMIT_SECONDS
      };
    }
  }
} 