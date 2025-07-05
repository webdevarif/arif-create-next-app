import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { generateOrderId, generateTrackingCode } from '@/lib/utils';
import { 
  validatePhoneNumber, 
  normalizePhoneNumber,
  PasswordUtils,
  createErrorResponse, 
  createSuccessResponse, 
  handleApiError,
  authenticateUser,
  verifyStoreOwnership,
  parseAndValidateRequest,
  extractPaginationParams,
  createPaginationResponse
} from '@/lib/utils';
import RESPONSE_CODE from '@/lib/response-code';
import { z } from 'zod';
import { ServiceUtils } from "./core";
import { 
  SteadfastOrderRequest, 
  SteadfastBulkOrderRequest,
  SteadfastOrderResponse,
  SteadfastBulkOrderResponse,
  SteadfastTrackingEvent,
  SteadfastConsignmentDetails,
  SteadfastTrackingResponse,
  ProductEntity,
  ProductResult,
  ProductSearchResponse,
  UserEntity,
  AuthResult,
  CourierSummary,
  CourierInfo,
  OpenAiPayload
} from "@/types";

/**
 * Courier Service - Handles courier-related operations
 */
export class CourierService {
  /**
   * Create a single Steadfast order
   */
  static async createSteadfastOrder(data: SteadfastOrderRequest): Promise<SteadfastOrderResponse> {
    try {
      console.log("Creating single Steadfast order:", data);
      // This is a placeholder. You would typically make an API call here.
      return { 
        success: true, 
        status: 200,
        message: "Steadfast order created successfully (mock)!",
        code: RESPONSE_CODE.COURIER_ORDER_CREATED_SUCCESS
      };
    } catch (error) {
      console.error("[CourierService] Error creating Steadfast order:", error);
      return {
        success: false,
        status: 500,
        message: "Failed to create Steadfast order",
        code: RESPONSE_CODE.COURIER_ORDER_CREATED_FAILED
      };
    }
  }

  /**
   * Create bulk Steadfast orders
   */
  static async createSteadfastBulkOrders(data: SteadfastBulkOrderRequest): Promise<SteadfastBulkOrderResponse> {
    try {
      console.log("Creating bulk Steadfast orders:", data);
      // This is a placeholder. You would typically make an API call here.
      return {
        status: 200,
        data: data.data.map(order => ({
          invoice: order.invoice,
          recipient_name: order.recipient_name,
          recipient_address: order.recipient_address,
          recipient_phone: order.recipient_phone,
          cod_amount: order.cod_amount.toString(),
          note: order.note,
          consignment_id: Math.floor(Math.random() * 1000000),
          tracking_code: `TRK${Math.floor(Math.random() * 1000000)}`,
          status: 'success' as const
        })),
        code: RESPONSE_CODE.COURIER_BULK_ORDER_CREATED_SUCCESS
      };
    } catch (error) {
      console.error("[CourierService] Error creating bulk Steadfast orders:", error);
      return {
        status: 500,
        data: [],
        code: RESPONSE_CODE.COURIER_BULK_ORDER_CREATED_FAILED
      };
    }
  }

  /**
   * Get Steadfast tracking details
   */
  static async getSteadfastTrackingDetails(trackingCode: string): Promise<SteadfastTrackingResponse> {
    try {
      console.log(`Getting tracking details for ${trackingCode}`);
      // This is a placeholder. You would typically make an API call here.
      
      const mockConsignmentDetails: SteadfastConsignmentDetails = {
        cus_name: "John Doe",
        cus_address: "123 Main St, Dhaka",
        cus_phone: "01712345678",
        cod_amount: 1000,
        track_id: trackingCode,
        invoice: "INV123",
        status: 1,
        rider: {
          name: "Rider Name",
          phone: "01787654321"
        },
        currenthub: {
          name: "Dhaka Hub",
          phone: "01711111111"
        }
      };

      const mockEvents: SteadfastTrackingEvent[] = [
        {
          id: 1,
          consignment_id: 123,
          text: "Order picked up from hub",
          created_at: new Date().toISOString(),
          deliveryman: {
            name: "Rider Name",
            phone: "01787654321"
          }
        }
      ];

      return [mockConsignmentDetails, mockEvents];
    } catch (error) {
      console.error("[CourierService] Error getting tracking details:", error);
      throw new Error("Failed to get tracking details");
    }
  }

  /**
   * Update customer courier data
   */
  static async updateCustomerCourierData(
    phone: string,
    storeId: number,
    courierData: any
  ): Promise<{ success: boolean; error?: string; updatedCount?: number; code?: string }> {
    try {
      const result = await db.customers.updateMany({
        where: {
          phone: phone,
          store_id: storeId
        },
        data: {
          courier_data: JSON.stringify(courierData),
          updated_at: new Date()
        }
      });
      
      console.log(`[CourierService] ✅ Courier data saved to database for phone: ${phone}`);
      console.log(`[CourierService] 📊 Updated ${result.count} customer(s)`);
      
      return { 
        success: true, 
        updatedCount: result.count,
        code: RESPONSE_CODE.COURIER_DATA_UPDATED_SUCCESS
      };
    } catch (error) {
      console.error('[CourierService] Failed to update customer courier data:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Database update failed',
        code: RESPONSE_CODE.COURIER_DATA_UPDATED_FAILED
      };
    }
  }

  /**
   * Get customer courier data
   */
  static async getCustomerCourierData(
    phone: string,
    storeId: number
  ): Promise<{ success: boolean; data?: any; error?: string; code?: string }> {
    try {
      const customer = await db.customers.findFirst({
        where: {
          phone: phone,
          store_id: storeId
        },
        select: {
          courier_data: true,
          updated_at: true
        }
      });

      if (!customer) {
        return { 
          success: false, 
          error: 'Customer not found',
          code: RESPONSE_CODE.COURIER_CUSTOMER_NOT_FOUND
        };
      }

      if (!customer.courier_data) {
        return { 
          success: true, 
          data: null,
          code: RESPONSE_CODE.COURIER_DATA_FETCHED_SUCCESS
        };
      }

      try {
        const parsedData = JSON.parse(customer.courier_data);
        return { 
          success: true, 
          data: parsedData,
          code: RESPONSE_CODE.COURIER_DATA_FETCHED_SUCCESS
        };
      } catch (parseError) {
        console.error('[CourierService] Failed to parse courier data:', parseError);
        return { 
          success: false, 
          error: 'Invalid courier data format',
          code: RESPONSE_CODE.COURIER_DATA_FETCHED_FAILED
        };
      }
    } catch (error) {
      console.error('[CourierService] Failed to get customer courier data:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Database query failed',
        code: RESPONSE_CODE.COURIER_DATA_FETCHED_FAILED
      };
    }
  }
}

/**
 * OTP Service - Handles OTP operations
 */
export class OTPService {
  private static readonly OTP_EXPIRY_MINUTES = 5;
  private static readonly RATE_LIMIT_SECONDS = 10;
  private static readonly MAX_ATTEMPTS = 3;

  // OTP validation schemas
  private static readonly sendOTPSchema = z.object({
    phone: z.string().refine((phone) => validatePhoneNumber(phone).isValid, {
      message: "Invalid phone number format"
    }),
    purpose: z.string().min(1, "Purpose is required"),
    storeId: z.number().optional(),
  });

  private static readonly verifyOTPSchema = z.object({
    phone: z.string().refine((phone) => validatePhoneNumber(phone).isValid, {
      message: "Invalid phone number format"
    }),
    code: z.string().length(6, "OTP code must be 6 digits"),
    purpose: z.string().min(1, "Purpose is required"),
  });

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
   * Check if phone number is rate limited
   */
  private static async isRateLimited(phone: string, purpose: string): Promise<boolean> {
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
   * Send OTP to phone number
   */
  static async sendOTP(data: z.infer<typeof OTPService.sendOTPSchema>): Promise<{
    success: boolean;
    message: string;
    error?: string;
    otpId?: number;
    expiresAt?: Date;
    code?: string;
  }> {
    try {
      // Validate input
      const validation = this.sendOTPSchema.safeParse(data);
      if (!validation.success) {
        return {
          success: false,
          message: "Invalid input data",
          error: validation.error.errors[0]?.message || "Validation failed",
          code: RESPONSE_CODE.ERROR
        };
      }

      const { phone, purpose, storeId } = validation.data;

      // Check rate limit
      const isRateLimited = await this.isRateLimited(phone, purpose);
      if (isRateLimited) {
        return {
          success: false,
          message: "Please wait before requesting another OTP",
          error: "Rate limit exceeded",
          code: RESPONSE_CODE.OTP_RATE_LIMITED
        };
      }

      // Generate OTP
      const otpCode = this.generateOTP();
      const expiresAt = new Date(Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000);

      // Save OTP to database
      const otpRecord = await db.oTP.create({
        data: {
          phone,
          code: otpCode,
          purpose,
          store_id: storeId,
          expires_at: expiresAt,
          attempts: 0
        }
      });

      // Send SMS
      const message = `Your OTP code is: ${otpCode}. Valid for ${this.OTP_EXPIRY_MINUTES} minutes.`;
      const smsSent = await this.sendSMS(phone, message);

      if (!smsSent) {
        // Delete the OTP record if SMS failed
        await db.oTP.delete({ where: { id: otpRecord.id } });
        return {
          success: false,
          message: "Failed to send OTP",
          error: "SMS delivery failed",
          code: RESPONSE_CODE.OTP_SENT_FAILED
        };
      }

      return {
        success: true,
        message: "OTP sent successfully",
        otpId: otpRecord.id,
        expiresAt,
        code: RESPONSE_CODE.OTP_SENT_SUCCESS
      };
    } catch (error) {
      console.error("Error sending OTP:", error);
      return {
        success: false,
        message: "Failed to send OTP",
        error: error instanceof Error ? error.message : "Unknown error",
        code: RESPONSE_CODE.OTP_SENT_FAILED
      };
    }
  }

  /**
   * Verify OTP code
   */
  static async verifyOTP(data: z.infer<typeof OTPService.verifyOTPSchema>): Promise<{
    success: boolean;
    message: string;
    error?: string;
    isValid?: boolean;
    code?: string;
  }> {
    try {
      // Validate input
      const validation = this.verifyOTPSchema.safeParse(data);
      if (!validation.success) {
        return {
          success: false,
          message: "Invalid input data",
          error: validation.error.errors[0]?.message || "Validation failed",
          code: RESPONSE_CODE.ERROR
        };
      }

      const { phone, code, purpose } = validation.data;

      // Find the most recent OTP for this phone and purpose
      const otpRecord = await db.oTP.findFirst({
        where: {
          phone,
          purpose,
          expires_at: {
            gt: new Date()
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      });

      if (!otpRecord) {
        return {
          success: false,
          message: "OTP not found or expired",
          error: "Invalid or expired OTP",
          code: RESPONSE_CODE.OTP_EXPIRED
        };
      }

      // Check if maximum attempts exceeded
      if (otpRecord.attempts >= this.MAX_ATTEMPTS) {
        return {
          success: false,
          message: "Maximum verification attempts exceeded",
          error: "Too many attempts",
          code: RESPONSE_CODE.OTP_MAX_ATTEMPTS_EXCEEDED
        };
      }

      // Update attempts count
      await db.oTP.update({
        where: { id: otpRecord.id },
        data: { attempts: otpRecord.attempts + 1 }
      });

      // Verify OTP code
      if (otpRecord.code !== code) {
        return {
          success: true,
          message: "OTP verification failed",
          isValid: false,
          code: RESPONSE_CODE.OTP_INVALID
        };
      }

      // Mark OTP as used
      await db.oTP.update({
        where: { id: otpRecord.id },
        data: { is_used: true }
      });

      return {
        success: true,
        message: "OTP verified successfully",
        isValid: true,
        code: RESPONSE_CODE.OTP_VERIFIED_SUCCESS
      };
    } catch (error) {
      console.error("Error verifying OTP:", error);
      return {
        success: false,
        message: "Failed to verify OTP",
        error: error instanceof Error ? error.message : "Unknown error",
        code: RESPONSE_CODE.OTP_VERIFIED_FAILED
      };
    }
  }

  /**
   * Get OTP status
   */
  static async getOTPStatus(phone: string, purpose: string): Promise<{
    canSend: boolean;
    timeRemaining: number;
    lastSentAt?: Date;
  }> {
    try {
      const recentOTP = await db.oTP.findFirst({
        where: {
          phone,
          purpose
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

      const timeSinceLastOTP = Date.now() - recentOTP.created_at.getTime();
      const timeRemaining = Math.max(0, this.RATE_LIMIT_SECONDS * 1000 - timeSinceLastOTP);

      return {
        canSend: timeRemaining === 0,
        timeRemaining: Math.ceil(timeRemaining / 1000),
        lastSentAt: recentOTP.created_at
      };
    } catch (error) {
      console.error("Error getting OTP status:", error);
      return {
        canSend: true,
        timeRemaining: 0
      };
    }
  }
}

/**
 * AI Service - Handles AI-related operations
 */
export class OpenAiService {
  private static readonly API_BASE_URL = "https://openrouter.ai/api/v1";
  private static readonly MODEL = "deepseek/deepseek-chat";

  /**
   * Get risk assessment summary
   */
  static async getRiskAssessmentSummary(courierData: OpenAiPayload): Promise<string> {
    const apiKey = process.env.OPENROUTER_DEEPSEEK_API_KEY;
    if (!apiKey) {
      console.error("OPENROUTER_DEEPSEEK_API_KEY is not set in environment variables.");
      throw new Error("AI service is not configured on the server.");
    }

    const { summary, couriers } = courierData;

    const prompt = `
      You are a risk analysis expert for an e-commerce business in Bangladesh that uses Cash on Delivery (COD).
      Analyze the following customer courier data and provide a short, one or two-sentence summary in simple Bengali.
      Your advice should help a manager decide whether this customer is safe for a new COD order or if some advance payment should be considered.
      
      Customer Data:
      - Total Parcels: ${summary.total_parcel}
      - Success Rate: ${summary.success_ratio.toFixed(1)}%
      - Successful Deliveries: ${summary.success_parcel}
      - Cancelled/Returned Deliveries: ${summary.cancelled_parcel}
      
      Courier Breakdown:
      ${couriers.map(c => `- ${c.name}: ${c.total_parcel} parcels with ${c.success_ratio.toFixed(1)}% success.`).join('\n')}

      Based on this data, provide your concise recommendation in Bengali. 
      For example, if the success rate is high, say "এই গ্রাহক খুবই নির্ভরযোগ্য, ক্যাশ অন ডেলিভারিতে অর্ডার করা যেতে পারে।" 
      If the rate is low, suggest "এই গ্রাহকের পূর্বের রেকর্ড ভালো নয়, অ্যাডভান্স পেমেন্ট নেওয়া উচিত।" 
      If they are a new customer with zero parcels, state that clearly like "এটি একটি নতুন গ্রাহক, তাই কোনো পূর্বের রেকর্ড নেই।"
    `;

    try {
      const response = await fetch(`${this.API_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
          'X-Title': process.env.SITE_NAME || 'Next Fast Courier',
        },
        body: JSON.stringify({
          model: this.MODEL,
          messages: [
            { role: 'system', content: 'You are a helpful assistant providing risk analysis for an e-commerce business in Bangladesh. Your responses must be in simple, clear Bengali.' },
            { role: 'user', content: prompt }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("OpenAI API error:", errorText);
        throw new Error(`AI API request failed with status ${response.status}`);
      }

      const completion = await response.json();
      const content = completion.choices[0]?.message?.content?.trim();

      if (!content) {
        throw new Error("AI returned an empty summary.");
      }

      return content;

    } catch (error) {
      console.error("Error in getRiskAssessmentSummary:", error);
      throw new Error("Failed to get AI summary from the service.");
    }
  }
}

/**
 * Product Service - Handles product-related operations
 */
export class ProductService {
  /**
   * Search products in a connected WordPress store
   */
  static async searchProducts(
    store: { url: string; api_key: string },
    query: string,
    limit: number = 10
  ): Promise<ProductResult> {
    if (!store.url || !store.api_key) {
      return {
        success: false,
        error: 'Store URL or API key is missing.',
        code: RESPONSE_CODE.PRODUCT_STORE_NOT_CONFIGURED
      };
    }

    try {
      const searchUrl = new URL('/wp-json/fast-courier/v1/products/search', store.url);
      searchUrl.searchParams.append('query', query);
      searchUrl.searchParams.append('limit', limit.toString());
      
      const response = await fetch(searchUrl.toString(), {
        headers: {
          'X-API-Key': store.api_key,
          'Content-Type': 'application/json',
        },
        // Add a timeout to prevent long waits for unresponsive sites
        signal: AbortSignal.timeout(20000), // 20 seconds
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData?.message || `The store responded with status ${response.status}`;
        console.error(`[ProductService] Error fetching products from ${store.url}: ${errorMessage}`);
        return {
          success: false,
          error: `Failed to fetch products: ${errorMessage}`,
          code: RESPONSE_CODE.PRODUCT_STORE_ERROR
        };
      }

      const result: ProductSearchResponse | { success: false; message: string } = await response.json();

      if (result.success) {
        return {
          success: true,
          products: result.data.products,
          total: result.data.total,
          code: RESPONSE_CODE.PRODUCT_SEARCH_SUCCESS
        };
      } else {
        // This case handles { success: false, message: "..." } from the plugin's API response
        const errorMessage = result.message || 'The store returned an unspecified error.';
        return {
          success: false,
          error: errorMessage,
          code: RESPONSE_CODE.PRODUCT_STORE_ERROR
        };
      }
    } catch (error) {
      console.error(`[ProductService] Network or other error when searching products for ${store.url}:`, error);
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return { 
            success: false, 
            error: 'The request to the store timed out.',
            code: RESPONSE_CODE.PRODUCT_STORE_TIMEOUT
          };
        }
        return { 
          success: false, 
          error: error.message,
          code: RESPONSE_CODE.PRODUCT_SEARCH_FAILED
        };
      }
      return {
        success: false,
        error: 'An unexpected error occurred while searching for products.',
        code: RESPONSE_CODE.PRODUCT_SEARCH_FAILED
      };
    }
  }
}

/**
 * Auth Service - Handles authentication operations
 */
export class AuthService {
  /**
   * Check if user exists
   */
  static async userExists(email: string, username: string, phone: string): Promise<UserEntity | null> {
    try {
      const user = await db.user.findFirst({
        where: {
          OR: [
            { email: email },
            { username: username },
            { phone: phone }
          ]
        }
      });
      return user;
    } catch (error) {
      console.error("[AuthService] Error checking if user exists:", error);
      return null;
    }
  }

  /**
   * Create user
   */
  static async createUser(data: {
    name: string;
    username: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<UserEntity> {
    try {
      const hashedPassword = await PasswordUtils.hashPassword(data.password);
      const user = await db.user.create({
        data: {
          name: data.name,
          username: data.username,
          email: data.email,
          password: hashedPassword,
          phone: data.phone || "",
          is_active: true,
          is_superuser: false,
          role: "user",
          plan: "Free",
        }
      });
      return user;
    } catch (error) {
      console.error("[AuthService] Error creating user:", error);
      throw error;
    }
  }

  /**
   * Get user by username or email
   */
  static async getUserByUsernameOrEmail(username: string): Promise<UserEntity | null> {
    try {
      const user = await db.user.findFirst({
        where: {
          OR: [
            { email: username },
            { username: username }
          ]
        }
      });
      return user;
    } catch (error) {
      console.error("[AuthService] Error getting user by username or email:", error);
      return null;
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(id: number): Promise<UserEntity | null> {
    try {
      const user = await db.user.findUnique({
        where: { id }
      });
      return user;
    } catch (error) {
      console.error("[AuthService] Error getting user by ID:", error);
      return null;
    }
  }

  /**
   * Get user by identifier (username, email, or phone)
   */
  static async getUserByIdentifier(identifier: string): Promise<UserEntity | null> {
    try {
      const user = await db.user.findFirst({
        where: {
          OR: [
            { email: identifier },
            { phone: identifier },
            { username: identifier }
          ]
        }
      });
      return user;
    } catch (error) {
      console.error("[AuthService] Error getting user by identifier:", error);
      return null;
    }
  }
} 