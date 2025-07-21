import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/[locale]/lib/auth';
import { db } from '@/app/[locale]/lib/db';
import { generateOrderId, generateTrackingCode } from '@/app/[locale]/lib/utils';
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
} from '@/app/[locale]/lib/utils';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { z } from 'zod';
import { ServiceUtils } from "./core";
import { SubscriptionService } from "./subscription";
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
  OpenAiPayload,
  UpdateUserProfileData,
  UserUpdateResult,
  ChangeUserPasswordData,
  PasswordChangeResult,
  PlanChangeResult
} from "@/app/[locale]/types";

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
   * Calculate risk assessment (score, level, OTP requirement, and customer status)
   */
  static calculateRiskAssessment(courierData: any, courierReports: any[] = []): {
    riskScore: number;
    riskLevel: 'LOW_RISK' | 'MEDIUM_RISK' | 'HIGH_RISK';
    otpRequired: boolean;
    newCustomer: boolean;
  } {
    let riskScore = 0;
    const actualCourierData = courierData?.courierData || courierData;
    const summary = actualCourierData?.summary;

    if (!summary) {
      return {
        riskScore: 0,
        riskLevel: 'LOW_RISK',
        otpRequired: false,
        newCustomer: true
      };
    }

    const totalParcel = summary.total_parcel || 0;
    const successParcel = summary.success_parcel || 0;
    const cancelledParcel = summary.cancelled_parcel || 0;
    const successRatio = summary.success_ratio || 0;

    console.log('[DEBUG] Courier Data Summary:', {
      totalParcel,
      successParcel,
      cancelledParcel,
      successRatio: `${successRatio}%`
    });

    // Risk factors and their weights
    const riskFactors = {
      // High cancellation ratio (25% weight)
      cancellationRisk: this.calculateCancellationRisk(cancelledParcel, totalParcel),
      
      // Low success ratio (20% weight)
      successRatioRisk: this.calculateSuccessRatioRisk(successRatio),
      
      // High order volume (15% weight)
      volumeRisk: this.calculateVolumeRisk(totalParcel),
      
      // Courier preference risk (15% weight)
      courierRisk: this.calculateCourierRisk(actualCourierData),
      
      // Return pattern risk (10% weight)
      returnPatternRisk: this.calculateReturnPatternRisk(actualCourierData),
      
      // Fraud reports risk (15% weight)
      fraudReportRisk: this.calculateFraudReportRisk(courierReports)
    };

    // Calculate weighted risk score
    riskScore = (
      riskFactors.cancellationRisk * 0.25 +
      riskFactors.successRatioRisk * 0.20 +
      riskFactors.volumeRisk * 0.15 +
      riskFactors.courierRisk * 0.15 +
      riskFactors.returnPatternRisk * 0.10 +
      riskFactors.fraudReportRisk * 0.15
    );

    console.log('[DEBUG] Risk Analysis Breakdown:', {
      cancellationRisk: {
        score: riskFactors.cancellationRisk,
        weight: '25%',
        weightedScore: (riskFactors.cancellationRisk * 0.25).toFixed(2)
      },
      successRatioRisk: {
        score: riskFactors.successRatioRisk,
        weight: '20%',
        weightedScore: (riskFactors.successRatioRisk * 0.20).toFixed(2)
      },
      volumeRisk: {
        score: riskFactors.volumeRisk,
        weight: '15%',
        weightedScore: (riskFactors.volumeRisk * 0.15).toFixed(2)
      },
      courierRisk: {
        score: riskFactors.courierRisk,
        weight: '15%',
        weightedScore: (riskFactors.courierRisk * 0.15).toFixed(2)
      },
      returnPatternRisk: {
        score: riskFactors.returnPatternRisk,
        weight: '10%',
        weightedScore: (riskFactors.returnPatternRisk * 0.10).toFixed(2)
      },
      fraudReportRisk: {
        score: riskFactors.fraudReportRisk,
        weight: '15%',
        weightedScore: (riskFactors.fraudReportRisk * 0.15).toFixed(2)
      }
    });

    // Cap score at 100 and determine risk level
    const finalRiskScore = Math.min(riskScore, 100);
    const riskLevel = finalRiskScore >= 40
      ? 'HIGH_RISK'
      : finalRiskScore >= 20
        ? 'MEDIUM_RISK'
        : 'LOW_RISK';
    const otpRequired = finalRiskScore >= 40;
    
    // Determine if customer is new (no courier history)
    const newCustomer = (summary.total_parcel || 0) === 0;

    console.log('[DEBUG] Final Risk Assessment:', {
      totalScore: finalRiskScore.toFixed(2),
      riskLevel,
      otpRequired,
      newCustomer
    });

    return {
      riskScore: finalRiskScore,
      riskLevel,
      otpRequired,
      newCustomer
    };
  }

  /**
   * Calculate risk score based on courier data (legacy method for backward compatibility)
   */
  static calculateRiskScore(courierData: any, courierReports: any[] = []): number {
    return this.calculateRiskAssessment(courierData, courierReports).riskScore;
  }

  /**
   * Calculate cancellation risk
   */
  private static calculateCancellationRisk(cancelledParcel: number, totalParcel: number): number {
    if (totalParcel === 0) return 0;
    const cancellationRatio = (cancelledParcel / totalParcel) * 100;
    
    if (cancellationRatio >= 30) return 100;
    if (cancellationRatio >= 20) return 80;
    if (cancellationRatio >= 15) return 60;
    if (cancellationRatio >= 10) return 40;
    if (cancellationRatio >= 5) return 20;
    return 0;
  }

  /**
   * Calculate success ratio risk
   */
  private static calculateSuccessRatioRisk(successRatio: number): number {
    if (successRatio >= 90) return 0;
    if (successRatio >= 80) return 20;
    if (successRatio >= 70) return 40;
    if (successRatio >= 60) return 60;
    if (successRatio >= 50) return 80;
    return 100;
  }

  /**
   * Calculate volume risk
   */
  private static calculateVolumeRisk(totalParcel: number): number {
    if (totalParcel >= 100) return 100;
    if (totalParcel >= 50) return 80;
    if (totalParcel >= 20) return 60;
    if (totalParcel >= 10) return 40;
    if (totalParcel >= 5) return 20;
    return 0;
  }

  /**
   * Calculate courier risk
   */
  private static calculateCourierRisk(courierData: any): number {
    let riskScore = 0;
    let totalCouriers = 0;
    let riskyCouriers = 0;

    const couriers = ['pathao', 'steadfast', 'parceldex', 'redx', 'paperfly'];
    
    couriers.forEach(courier => {
      const data = courierData[courier];
      if (data && data.total_parcel > 0) {
        totalCouriers++;
        if (data.success_ratio < 70) {
          riskyCouriers++;
        }
      }
    });

    if (totalCouriers === 0) return 0;
    return (riskyCouriers / totalCouriers) * 100;
  }

  /**
   * Calculate return pattern risk
   */
  private static calculateReturnPatternRisk(courierData: any): number {
    // This could be enhanced with more sophisticated pattern analysis
    // For now, we'll use a simple approach based on overall success ratio
    const summary = courierData?.summary;
    if (!summary) return 0;
    
    const successRatio = summary.success_ratio || 0;
    if (successRatio < 70) return 100;
    if (successRatio < 80) return 60;
    if (successRatio < 90) return 30;
    return 0;
  }

  /**
   * Calculate fraud report risk
   */
  private static calculateFraudReportRisk(courierReports: any[]): number {
    const reportCount = courierReports.length;
    
    if (reportCount >= 5) return 100;
    if (reportCount >= 3) return 80;
    if (reportCount >= 2) return 60;
    if (reportCount >= 1) return 40;
    return 0;
  }

  /**
   * Get comprehensive risk assessment summary
   */
  static async getRiskAssessmentSummary(data: any): Promise<string> {
    const apiKey = process.env.OPENROUTER_DEEPSEEK_API_KEY;
    if (!apiKey) {
      console.error("OPENROUTER_DEEPSEEK_API_KEY is not set in environment variables.");
      throw new Error("AI service is not configured on the server.");
    }

    // Debug logging in AI service
    console.log('=== AI SERVICE DEBUG ===');
    console.log('Received data:', JSON.stringify(data, null, 2));
    console.log('Blacklist:', data.blacklist);
    console.log('Courier Data:', data.courierData);
    console.log('Past Orders:', data.pastOrders);
    console.log('Courier Reports:', data.courierReports);
    console.log('=== END AI SERVICE DEBUG ===');

    // Extract all relevant data
    const blacklist = data.blacklist;
    const courierData = data.courierData;
    const pastOrders = data.pastOrders || [];
    const courierReports = data.courierReports || [];

    // Build comprehensive analysis prompt
    let analysisData = "গ্রাহকের বিস্তারিত তথ্য:\n\n";

    // 1. Blacklist Information
    if (blacklist) {
      analysisData += `🚫 ব্ল্যাকলিস্ট তথ্য:\n`;
      analysisData += `- কারণ: ${blacklist.reason || 'কোনো কারণ উল্লেখ নেই'}\n`;
      analysisData += `- নোট: ${blacklist.notes || 'কোনো নোট নেই'}\n`;
      analysisData += `- ব্ল্যাকলিস্টে যোগ করার তারিখ: ${new Date(blacklist.created_at).toLocaleDateString('bn-BD')}\n\n`;
    } else {
      analysisData += `✅ ব্ল্যাকলিস্টে নেই\n\n`;
    }

    // 2. Courier Data Analysis
    const actualCourierData = courierData?.courierData || courierData;
    if (actualCourierData?.summary) {
      const summary = actualCourierData.summary;
      analysisData += `📦 কুরিয়ার ডেলিভারি ইতিহাস:\n`;
      analysisData += `- মোট পার্সেল: ${summary.total_parcel || 0}\n`;
      analysisData += `- সফল ডেলিভারি: ${summary.success_parcel || 0}\n`;
      analysisData += `- বাতিল/ফেরত: ${summary.cancelled_parcel || 0}\n`;
      analysisData += `- সফলতার হার: ${(summary.success_ratio || 0).toFixed(1)}%\n\n`;

      // Individual courier breakdown
      if (actualCourierData.pathao?.total_parcel > 0) {
        analysisData += `- Pathao: ${actualCourierData.pathao.total_parcel} পার্সেল, ${actualCourierData.pathao.success_ratio.toFixed(1)}% সফল\n`;
      }
      if (actualCourierData.steadfast?.total_parcel > 0) {
        analysisData += `- Steadfast: ${actualCourierData.steadfast.total_parcel} পার্সেল, ${actualCourierData.steadfast.success_ratio.toFixed(1)}% সফল\n`;
      }
      if (actualCourierData.parceldex?.total_parcel > 0) {
        analysisData += `- ParcelDex: ${actualCourierData.parceldex.total_parcel} পার্সেল, ${actualCourierData.parceldex.success_ratio.toFixed(1)}% সফল\n`;
      }
      if (actualCourierData.redx?.total_parcel > 0) {
        analysisData += `- RedX: ${actualCourierData.redx.total_parcel} পার্সেল, ${actualCourierData.redx.success_ratio.toFixed(1)}% সফল\n`;
      }
      if (actualCourierData.paperfly?.total_parcel > 0) {
        analysisData += `- PaperFly: ${actualCourierData.paperfly.total_parcel} পার্সেল, ${actualCourierData.paperfly.success_ratio.toFixed(1)}% সফল\n`;
      }
      analysisData += '\n';
    } else {
      analysisData += `📦 কুরিয়ার ডেলিভারি ইতিহাস: কোনো তথ্য নেই\n\n`;
    }

    // 3. Past Orders Analysis
    if (pastOrders.length > 0) {
      analysisData += `🛒 পূর্ববর্তী অর্ডার ইতিহাস (${pastOrders.length}টি):\n`;
      const recentOrders = pastOrders.slice(0, 5); // Show last 5 orders
      recentOrders.forEach((order: any, index: number) => {
        analysisData += `${index + 1}. অর্ডার #${order.invoice || order.id}: ${order.status} (${new Date(order.created_at).toLocaleDateString('bn-BD')})\n`;
      });
      if (pastOrders.length > 5) {
        analysisData += `... এবং আরও ${pastOrders.length - 5}টি অর্ডার\n`;
      }
      analysisData += '\n';
    } else {
      analysisData += `🛒 পূর্ববর্তী অর্ডার: কোনো অর্ডার নেই\n\n`;
    }

    // 4. Fraud Reports
    if (courierReports.length > 0) {
      analysisData += `🚨 প্রতারণার রিপোর্ট (${courierReports.length}টি):\n`;
      const recentReports = courierReports.slice(0, 3); // Show last 3 reports
      recentReports.forEach((report: any, index: number) => {
        analysisData += `${index + 1}. ${report.courierName || 'কুরিয়ার'}: ${report.details} (${new Date(report.created_at).toLocaleDateString('bn-BD')})\n`;
      });
      if (courierReports.length > 3) {
        analysisData += `... এবং আরও ${courierReports.length - 3}টি রিপোর্ট\n`;
      }
      analysisData += '\n';
    } else {
      analysisData += `🚨 প্রতারণার রিপোর্ট: কোনো রিপোর্ট নেই\n\n`;
    }

    // Calculate risk assessment
    const riskAssessment = this.calculateRiskAssessment(courierData, courierReports);

    // Add risk score information to analysis
    analysisData += `📊 রিস্ক অ্যাসেসমেন্ট:\n`;
    analysisData += `- রিস্ক স্কোর: ${riskAssessment.riskScore.toFixed(1)}/100\n`;
    analysisData += `- রিস্ক লেভেল: ${riskAssessment.riskLevel}\n`;
    analysisData += `- OTP প্রয়োজন: ${riskAssessment.otpRequired ? 'হ্যাঁ' : 'না'}\n`;
    analysisData += `- নতুন গ্রাহক: ${riskAssessment.newCustomer ? 'হ্যাঁ' : 'না'}\n\n`;

    const prompt = `
      আপনি একজন অভিজ্ঞ রিস্ক অ্যানালিস্ট যিনি বাংলাদেশের ই-কমার্স ব্যবসার জন্য ক্যাশ অন ডেলিভারি (COD) অর্ডার বিশ্লেষণ করেন।

      নিম্নলিখিত গ্রাহকের বিস্তারিত তথ্য বিশ্লেষণ করে একটি সম্পূর্ণ রিস্ক অ্যাসেসমেন্ট দিন:

      ${analysisData}

      আপনার বিশ্লেষণে নিম্নলিখিত বিষয়গুলি অন্তর্ভুক্ত করুন:
      1. ব্ল্যাকলিস্ট স্ট্যাটাস এবং এর গুরুত্ব
      2. কুরিয়ার ডেলিভারি ইতিহাসের বিশ্লেষণ
      3. পূর্ববর্তী অর্ডারগুলির প্যাটার্ন
      4. প্রতারণার রিপোর্টের প্রভাব
      5. রিস্ক স্কোর এবং এর ব্যাখ্যা
      6. সামগ্রিক রিস্ক লেভেল

      সবশেষে স্পষ্টভাবে বলুন: "সুপারিশ: [ক্যাশ অন ডেলিভারি দিতে হবে / অ্যাডভান্স পেমেন্ট নিতে হবে / আংশিক অ্যাডভান্স নিতে হবে]"

      আপনার উত্তর সম্পূর্ণ বাংলায় দিন এবং বিস্তারিত কিন্তু সহজ ভাষায় লিখুন।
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
    subscriptionPlan?: string;
  }): Promise<UserEntity> {
    try {
      const hashedPassword = await PasswordUtils.hashPassword(data.password);
      
      // Always create user with FREE plan initially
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
          plan: "FREE", // Always start with FREE plan
        }
      });

      // Create subscription for the user using SubscriptionService with FREE plan
      await SubscriptionService.createOrUpdateSubscription(user.id, "FREE", 'active');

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

  /**
   * Update user profile
   */
  static async updateUserProfile(userId: number, data: UpdateUserProfileData): Promise<UserUpdateResult> {
    try {
      console.log('[AuthService] updateUserProfile called with:', { userId, data });
      
      // Get current user to check if username/phone are being changed
      const currentUser = await this.getUserById(userId);
      console.log('[AuthService] Current user:', currentUser);
      
      if (!currentUser) {
        console.log('[AuthService] User not found');
        return {
          success: false,
          error: 'User not found'
        };
      }

      // Check if username is being changed and if it's already taken
      if (data.username !== currentUser.username) {
        console.log('[AuthService] Username changed, checking if taken...');
        const existingUser = await this.userExists('', data.username, '');
        if (existingUser && existingUser.id !== userId) {
          console.log('[AuthService] Username already taken');
          return {
            success: false,
            error: 'Username is already taken'
          };
        }
      }

      // Check if phone is being changed and if it's already taken
      if (data.phone !== currentUser.phone) {
        console.log('[AuthService] Phone changed, checking if taken...');
        const existingUser = await this.userExists('', '', data.phone);
        if (existingUser && existingUser.id !== userId) {
          console.log('[AuthService] Phone already taken');
          return {
            success: false,
            error: 'Phone number is already taken'
          };
        }
      }

      console.log('[AuthService] Updating user in database...');
      // Update user profile
      const updatedUser = await db.user.update({
        where: { id: userId },
        data: {
          name: data.name,
          username: data.username,
          phone: data.phone,
          image: data.image,
          updated_at: new Date(),
        },
      });

      console.log('[AuthService] User updated successfully:', updatedUser);

      return {
        success: true,
        user: updatedUser,
        message: 'Profile updated successfully'
      };

    } catch (error: any) {
      console.error("[AuthService] Error updating user profile:", error);
      console.error("[AuthService] Error stack:", error?.stack);
      return {
        success: false,
        error: 'Failed to update profile: ' + (error?.message || 'Unknown error')
      };
    }
  }

  /**
   * Change user password
   */
  static async changeUserPassword(userId: number, data: ChangeUserPasswordData): Promise<PasswordChangeResult> {
    try {
      // Get current user with password
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { password: true }
      });

      if (!user?.password) {
        return {
          success: false,
          error: 'User not found or no password set'
        };
      }

      // Verify current password
      const isCurrentPasswordValid = await PasswordUtils.comparePassword(
        data.currentPassword,
        user.password
      );

      if (!isCurrentPasswordValid) {
        return {
          success: false,
          error: 'Current password is incorrect'
        };
      }

      // Hash new password
      const hashedNewPassword = await PasswordUtils.hashPassword(data.newPassword);

      // Update password
      await db.user.update({
        where: { id: userId },
        data: {
          password: hashedNewPassword,
          updated_at: new Date(),
        },
      });

      return {
        success: true,
        message: 'Password changed successfully'
      };

    } catch (error) {
      console.error("[AuthService] Error changing user password:", error);
      return {
        success: false,
        error: 'Failed to change password'
      };
    }
  }

  /**
   * Change user plan
   */
  static async changeUserPlan(userId: number, plan: 'FREE' | 'BASIC' | 'PRO' | 'ENTERPRISE'): Promise<PlanChangeResult> {
    try {
      // Get current user
      const user = await this.getUserById(userId);

      if (!user) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      // Check if user is already on the selected plan
      if (user.plan === plan) {
        return {
          success: false,
          error: 'You are already on this plan'
        };
      }

      // Determine if this is an upgrade (moving to a higher tier plan)
      const planHierarchy = ['FREE', 'BASIC', 'PRO', 'ENTERPRISE'];
      const currentPlanIndex = planHierarchy.indexOf(user.plan || 'FREE');
      const newPlanIndex = planHierarchy.indexOf(plan);
      const isUpgrade = newPlanIndex > currentPlanIndex;

      // Update user plan
      const updatedUser = await db.user.update({
        where: { id: userId },
        data: {
          plan: plan,
          updated_at: new Date(),
        },
      });

      // For upgrades, set status to 'inactive' and next_billing_at to null
      // For downgrades or same plan, set status to 'active'
      const subscriptionStatus = isUpgrade ? 'inactive' : 'active';
      const nextBillingAt = isUpgrade ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

      // Update subscription in SubscriptionService
      await SubscriptionService.createOrUpdateSubscription(userId, plan, subscriptionStatus, nextBillingAt);

      return {
        success: true,
        user: updatedUser,
        message: `Successfully changed to ${plan} plan${isUpgrade ? ' (payment required)' : ''}`
      };

    } catch (error) {
      console.error("[AuthService] Error changing user plan:", error);
      return {
        success: false,
        error: 'Failed to change plan'
      };
    }
  }
} 

/**
 * Courier validation services
 */
export class CourierValidationService {
  /**
   * Validates Steadfast credentials by checking balance
   */
  static async validateSteadfastCredentials(
    storeId: number,
    apiKey: string,
    secretKey: string
  ): Promise<{ success: boolean; balance?: number; error?: string }> {
    try {
      const response = await fetch(`/api/stores/${storeId}/courier/steadfast/check-balance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: apiKey,
          secret_key: secretKey,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        return {
          success: true,
          balance: result.data?.balance,
        };
      } else {
        return {
          success: false,
          error: result.error || 'Invalid Steadfast credentials',
        };
      }
    } catch (error) {
      console.error('Steadfast validation error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  }

  /**
   * Validates Pathao credentials
   */
  static async validatePathaoCredentials(
    storeId: number,
    clientId: string,
    clientSecret: string,
    username: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // For now, we'll do a basic validation
      // In the future, implement actual Pathao API validation here
      
      // Example Pathao API validation (you'll need to implement this based on Pathao's API)
      // const response = await fetch('https://api.pathao.com/validate', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     client_id: clientId,
      //     client_secret: clientSecret,
      //     username: username,
      //     password: password,
      //   }),
      // });
      
      // if (!response.ok) {
      //   throw new Error('Invalid Pathao credentials');
      // }

      // For now, we'll simulate a successful validation
      // Remove this when you implement actual Pathao API validation
      return {
        success: true,
      };
      
    } catch (error) {
      console.error('Pathao validation error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Invalid Pathao credentials',
      };
    }
  }
} 