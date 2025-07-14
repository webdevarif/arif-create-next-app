import { db } from '@/app/[locale]/lib/db';
import { DASHBOARD_ROUTES } from '@/app/[locale]/lib/routes';
import { 
  NotificationType, 
  NotificationPriority, 
  NotificationCategory,
  BaseNotification,
  NotificationStats,
  NotificationPreferences
} from '@/app/[locale]/types/notifications';
import { OpenAiService } from './external';

// Helper function to get user's language preference
async function getUserLanguage(userId: number): Promise<'en' | 'bn'> {
  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { 
        // You can add a language field to the User model if needed
        // For now, we'll default to English
      }
    });
    
    // Default to English, you can modify this based on user preferences
    return 'en';
  } catch (error) {
    console.error('[NotificationService] Error getting user language:', error);
    return 'en';
  }
}

/**
 * Notification Service - Handles notification creation and management
 */
export class NotificationService {
  /**
   * Generate AI-powered notification message
   */
  private static async generateAIMessage(
    type: string,
    data: Record<string, any>,
    language: 'en' | 'bn' = 'en'
  ): Promise<string | null> {
    try {
      const apiKey = process.env.OPENROUTER_DEEPSEEK_API_KEY;
      if (!apiKey) {
        console.log('[NotificationService] AI API key not configured, using default message');
        return null;
      }

      console.log('data', data);
      console.log('language', language);

      let prompt = '';
      const isEnglish = language === 'en';
      const name = data.customerName || data.name || 'Customer';

      // Notification style instructions
      const styleInstructionEn = 'Write a friendly, conversational notification message (1-2 sentences) for a dashboard popup. Use natural, helpful language that guides the user on what to do next. Do NOT include greetings, signatures, subject lines, or markdown formatting. Only output the notification message.';
      const styleInstructionBn = 'ড্যাশবোর্ড পপআপের জন্য বন্ধুত্বপূর্ণ, স্বাভাবিক বিজ্ঞপ্তি বার্তা (১-২ বাক্য) লিখুন। সহজ, সহায়ক ভাষা ব্যবহার করুন যা ব্যবহারকারীকে পরবর্তী পদক্ষেপ সম্পর্কে নির্দেশনা দেয়। কোনো শুভেচ্ছা, স্বাক্ষর, বিষয়বস্তু বা মার্কডাউন ফরম্যাটিং রাখবেন না। শুধু বিজ্ঞপ্তি বার্তাটি দিন।';

      switch (type) {
        case 'subscription_update':
          // Handle different types of subscription changes with specific prompts
          const isExpired = data.newStatus === 'expired' || data.newPaymentStatus === 'unpaid';
          const isActivated = data.newStatus === 'active' && data.oldStatus !== 'active';
          const isPlanChanged = data.oldPlan && data.newPlan && data.oldPlan !== data.newPlan;
          
          if (isExpired) {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s subscription has expired. Write a friendly message explaining this and suggesting they contact customer support or renew their subscription.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর সাবস্ক্রিপশন মেয়াদোত্তীর্ণ হয়েছে। এটি ব্যাখ্যা করে একটি বন্ধুত্বপূর্ণ বার্তা লিখুন এবং কাস্টমার সাপোর্টে যোগাযোগ বা সাবস্ক্রিপশন নবায়নের পরামর্শ দিন।`;
          } else if (isActivated) {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s subscription has been activated. Write a friendly message confirming this and welcoming them back.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর সাবস্ক্রিপশন সক্রিয় করা হয়েছে। এটি নিশ্চিত করে একটি বন্ধুত্বপূর্ণ বার্তা লিখুন এবং তাদের স্বাগত জানান।`;
          } else if (isPlanChanged) {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s subscription plan has been changed from ${data.oldPlan} to ${data.newPlan}. Write a friendly message explaining this change.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর সাবস্ক্রিপশন প্ল্যান ${data.oldPlan} থেকে ${data.newPlan} এ পরিবর্তন করা হয়েছে। এই পরিবর্তনটি ব্যাখ্যা করে একটি বন্ধুত্বপূর্ণ বার্তা লিখুন।`;
          } else {
            prompt = isEnglish 
              ? `${styleInstructionEn}\nContext: Admin ${data.updatedBy || 'System'} has updated ${name}'s subscription. Changes: ${data.changes || 'No specific changes'}. Write a helpful message explaining what happened and what the user should do next.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: অ্যাডমিন ${data.updatedBy || 'সিস্টেম'} ${name} এর সাবস্ক্রিপশন আপডেট করেছেন। পরিবর্তনসমূহ: ${data.changes || 'কোনো নির্দিষ্ট পরিবর্তন নেই'}। কী ঘটেছে এবং ব্যবহারকারী কী করবেন তা সহজ ভাষায় লিখুন।`;
          }
          break;

        case 'subscription_activated':
          const isNewSubscription = !data.oldStatus || data.oldStatus === 'no_subscription';
          const isReactivation = data.oldStatus === 'expired' || data.oldStatus === 'pending';
          
          if (isNewSubscription) {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s ${data.plan || 'Plan'} subscription has been activated for the first time. Write a warm welcome message introducing them to their new subscription and all the features they now have access to.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর ${data.plan || 'প্ল্যান'} সাবস্ক্রিপশন প্রথমবারের মতো সক্রিয় করা হয়েছে। তাদের নতুন সাবস্ক্রিপশন এবং এখন তারা যে সব ফিচার ব্যবহার করতে পারবেন তা পরিচয় করিয়ে একটি উষ্ণ স্বাগত বার্তা লিখুন।`;
          } else if (isReactivation) {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s ${data.plan || 'Plan'} subscription has been reactivated. Write a friendly message welcoming them back and confirming their subscription is now active again.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর ${data.plan || 'প্ল্যান'} সাবস্ক্রিপশন পুনরায় সক্রিয় করা হয়েছে। তাদের ফিরে আসার জন্য স্বাগত জানিয়ে একটি বন্ধুত্বপূর্ণ বার্তা লিখুন এবং তাদের সাবস্ক্রিপশন এখন আবার সক্রিয় বলে নিশ্চিত করুন।`;
          } else {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s ${data.plan || 'Plan'} subscription has been activated. Write a friendly welcome message confirming their subscription is now active and they can start using all features.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর ${data.plan || 'প্ল্যান'} সাবস্ক্রিপশন সক্রিয় করা হয়েছে। তাদের সাবস্ক্রিপশন এখন সক্রিয় এবং তারা সব ফিচার ব্যবহার করতে পারবেন বলে একটি বন্ধুত্বপূর্ণ স্বাগত বার্তা লিখুন।`;
          }
          break;

        case 'subscription_deactivated':
          const deactivationReason = data.reason || 'administrative action';
          const isTemporaryDeactivation = deactivationReason.includes('payment') || deactivationReason.includes('pending');
          const isPermanentDeactivation = deactivationReason.includes('violation') || deactivationReason.includes('suspended');
          
          if (isTemporaryDeactivation) {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s ${data.plan || 'Plan'} subscription has been temporarily deactivated due to ${deactivationReason}. Write a helpful message explaining this is temporary and how they can reactivate by resolving the issue.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর ${data.plan || 'প্ল্যান'} সাবস্ক্রিপশন ${deactivationReason} এর কারণে সাময়িকভাবে নিষ্ক্রিয় করা হয়েছে। এটি সাময়িক এবং তারা কীভাবে সমস্যাটি সমাধান করে পুনরায় সক্রিয় করতে পারবেন তা ব্যাখ্যা করে একটি সহায়ক বার্তা লিখুন।`;
          } else if (isPermanentDeactivation) {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s ${data.plan || 'Plan'} subscription has been deactivated due to ${deactivationReason}. Write a clear message explaining this and suggesting they contact customer support for more information.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর ${data.plan || 'প্ল্যান'} সাবস্ক্রিপশন ${deactivationReason} এর কারণে নিষ্ক্রিয় করা হয়েছে। এটি ব্যাখ্যা করে একটি স্পষ্ট বার্তা লিখুন এবং আরও তথ্যের জন্য কাস্টমার সাপোর্টে যোগাযোগ করার পরামর্শ দিন।`;
          } else {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s ${data.plan || 'Plan'} subscription has been deactivated due to ${deactivationReason}. Write a helpful message explaining this and suggesting they contact customer support if they have questions or want to reactivate.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর ${data.plan || 'প্ল্যান'} সাবস্ক্রিপশন ${deactivationReason} এর কারণে নিষ্ক্রিয় করা হয়েছে। এটি ব্যাখ্যা করে একটি সহায়ক বার্তা লিখুন এবং তাদের প্রশ্ন থাকলে বা পুনরায় সক্রিয় করতে চাইলে কাস্টমার সাপোর্টে যোগাযোগ করার পরামর্শ দিন।`;
          }
          break;

        case 'subscription_expired':
          const expiredDate = data.expiredDate ? new Date(data.expiredDate).toLocaleDateString() : 'recently';
          const expiredDateBn = data.expiredDate ? new Date(data.expiredDate).toLocaleDateString('bn-BD') : 'সম্প্রতি';
          prompt = isEnglish
            ? `${styleInstructionEn}\nContext: ${name}'s ${data.plan || 'Plan'} subscription expired on ${expiredDate}. Write a friendly message explaining this and encouraging them to renew their subscription to continue using our services.`
            : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর ${data.plan || 'প্ল্যান'} সাবস্ক্রিপশন ${expiredDateBn} মেয়াদোত্তীর্ণ হয়েছে। এটি ব্যাখ্যা করে একটি বন্ধুত্বপূর্ণ বার্তা লিখুন এবং আমাদের সেবা ব্যবহার চালিয়ে যাওয়ার জন্য তাদের সাবস্ক্রিপশন নবায়নের উৎসাহ দিন।`;
          break;

        case 'plan_request':
          const requestType = data.requestType || 'change';
          const requestedPlan = data.requestedPlan || 'new plan';
          const currentPlan = data.currentPlan || 'current plan';
          const status = data.status || 'pending';
          const adminNotes = data.adminNotes || '';
          
          if (status === 'approved') {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s plan change request from ${currentPlan} to ${requestedPlan} has been approved. Write a friendly message confirming this approval and welcoming them to their new plan.${adminNotes ? ` Admin notes: ${adminNotes}` : ''}`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর ${currentPlan} থেকে ${requestedPlan} প্ল্যান পরিবর্তনের অনুরোধ অনুমোদিত হয়েছে। এই অনুমোদন নিশ্চিত করে একটি বন্ধুত্বপূর্ণ বার্তা লিখুন এবং তাদের নতুন প্ল্যানে স্বাগত জানান।${adminNotes ? ` অ্যাডমিন নোট: ${adminNotes}` : ''}`;
          } else if (status === 'rejected') {
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: ${name}'s plan change request from ${currentPlan} to ${requestedPlan} has been rejected. Write a helpful message explaining this and suggesting they contact support if they have questions.${adminNotes ? ` Admin notes: ${adminNotes}` : ''}`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ${name} এর ${currentPlan} থেকে ${requestedPlan} প্ল্যান পরিবর্তনের অনুরোধ বাতিল হয়েছে। এটি ব্যাখ্যা করে একটি সহায়ক বার্তা লিখুন এবং তাদের প্রশ্ন থাকলে সাপোর্টে যোগাযোগ করার পরামর্শ দিন।${adminNotes ? ` অ্যাডমিন নোট: ${adminNotes}` : ''}`;
          } else {
            // For admin notifications about new requests
            prompt = isEnglish
              ? `${styleInstructionEn}\nContext: User ${name} has submitted a new plan change request from ${currentPlan} to ${requestedPlan} (${requestType}). Write a brief notification message for admin dashboard.`
              : `${styleInstructionBn}\nপ্রসঙ্গ: ব্যবহারকারী ${name} ${currentPlan} থেকে ${requestedPlan} (${requestType}) প্ল্যান পরিবর্তনের নতুন অনুরোধ জমা দিয়েছেন। অ্যাডমিন ড্যাশবোর্ডের জন্য একটি সংক্ষিপ্ত বিজ্ঞপ্তি বার্তা লিখুন।`;
          }
          break;

        default:
          return null;
      }

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
          'X-Title': process.env.SITE_NAME || 'Next Fast Courier',
        },
        body: JSON.stringify({
          model: 'deepseek/deepseek-chat',
          messages: [
            { 
              role: 'system', 
              content: isEnglish 
                ? 'You are a helpful customer service assistant that writes friendly, conversational notification messages. Use natural, everyday language that sounds human and helpful. Focus on being supportive and guiding users on what to do next. Keep messages warm and encouraging.'
                : 'আপনি একজন সহায়ক কাস্টমার সার্ভিস সহকারী যা বন্ধুত্বপূর্ণ, স্বাভাবিক বিজ্ঞপ্তি বার্তা লিখেন। মানুষের মতো স্বাভাবিক, দৈনন্দিন ভাষা ব্যবহার করুন যা সহায়ক এবং বন্ধুত্বপূর্ণ। সহায়ক হওয়ার উপর ফোকাস করুন এবং ব্যবহারকারীদের পরবর্তী পদক্ষেপ সম্পর্কে নির্দেশনা দিন। বার্তাগুলি উষ্ণ এবং উৎসাহজনক রাখুন।'
            },
            { role: 'user', content: prompt }
          ],
          max_tokens: 150,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        console.log('[NotificationService] AI API request failed, using default message');
        return null;
      }

      const completion = await response.json();
      const content = completion.choices[0]?.message?.content?.trim();

      if (!content) {
        console.log('[NotificationService] AI returned empty content, using default message');
        return null;
      }

      console.log('[NotificationService] AI generated message:', content);
      return content;

    } catch (error) {
      console.error('[NotificationService] Error generating AI message:', error);
      return null;
    }
  }
  /**
   * Create a new notification
   */
  static async createNotification(
    userId: number,
    type: string,
    title: string,
    message: string,
    options: {
      data?: Record<string, any>;
      entity_type?: string;
      entity_id?: number;
      priority?: 'low' | 'normal' | 'high' | 'urgent';
      category?: string;
      link?: string;
      language?: 'en' | 'bn';
      useAI?: boolean;
    } = {}
  ): Promise<{ success: boolean; notification?: any; error?: string }> {
    try {
      let finalMessage = message;
      let finalTitle = title;

      // Try to generate AI message if enabled and data is available
      if (options.useAI !== false && options.data && options.language) {
        try {
          const aiMessage = await this.generateAIMessage(type, options.data, options.language);
          if (aiMessage) {
            finalMessage = aiMessage;
            console.log('[NotificationService] Using AI-generated message');
          } else {
            console.log('[NotificationService] AI generation failed, using default message');
          }
        } catch (aiError) {
          console.error('[NotificationService] AI generation error, using default message:', aiError);
        }
      }

      const notification = await db.notification.create({
        data: {
          user_id: userId,
          type,
          title: finalTitle,
          message: finalMessage,
          data: options.data ? JSON.stringify(options.data) : null,
          entity_type: options.entity_type,
          entity_id: options.entity_id,
          priority: options.priority || 'normal',
          category: options.category,
          link: options.link || null,
        },
      });

      return { success: true, notification };
    } catch (error) {
      console.error('[NotificationService] Error creating notification:', error);
      return { success: false, error: 'Failed to create notification' };
    }
  }

  /**
   * Create notification for subscription plan update
   */
  static async createSubscriptionUpdateNotification(
    userId: number,
    updateData: {
      oldPlan?: string;
      newPlan: string;
      oldStatus?: string;
      newStatus: string;
      oldEndDate?: Date | null;
      newEndDate?: Date | null;
      oldPaymentStatus?: string;
      newPaymentStatus?: string;
      updatedBy: string; // Admin who made the change
      billingCycle?: string;
      customerName?: string; // Customer's name for personalization
      language?: 'en' | 'bn';
      useAI?: boolean;
      locale?: string;
    }
  ): Promise<{ success: boolean; notification?: any; error?: string }> {
    const {
      oldPlan,
      newPlan,
      oldStatus,
      newStatus,
      oldEndDate,
      newEndDate,
      oldPaymentStatus,
      newPaymentStatus,
      updatedBy,
      billingCycle,
      language = 'en',
      useAI = true,
      locale
    } = updateData;

    // Determine what changed
    const changes: string[] = [];
    
    if (oldPlan && newPlan && oldPlan !== newPlan) {
      changes.push(`Plan changed from ${oldPlan} to ${newPlan}`);
    }
    
    if (oldStatus && newStatus && oldStatus !== newStatus) {
      changes.push(`Status changed from ${oldStatus} to ${newStatus}`);
    }
    
    if (oldPaymentStatus && newPaymentStatus && oldPaymentStatus !== newPaymentStatus) {
      changes.push(`Payment status changed from ${oldPaymentStatus} to ${newPaymentStatus}`);
    }
    
    if (oldEndDate !== newEndDate) {
      if (!oldEndDate && newEndDate) {
        changes.push(`End date set to ${new Date(newEndDate).toLocaleDateString()}`);
      } else if (oldEndDate && !newEndDate) {
        changes.push('End date removed');
      } else if (oldEndDate && newEndDate && oldEndDate.getTime() !== newEndDate.getTime()) {
        changes.push(`End date changed from ${new Date(oldEndDate).toLocaleDateString()} to ${new Date(newEndDate).toLocaleDateString()}`);
      }
    }

    if (billingCycle) {
      changes.push(`Billing cycle set to ${billingCycle}`);
    }

    // If no changes detected, don't create notification
    if (changes.length === 0) {
      return { success: true };
    }

    // Determine priority based on changes
    let priority: 'low' | 'normal' | 'high' | 'urgent' = 'normal';
    if (newStatus === 'expired' || newPaymentStatus === 'expired') {
      priority = 'urgent';
    } else if (newStatus === 'active' && oldStatus !== 'active') {
      priority = 'high';
    } else if (changes.some(change => change.includes('Plan changed'))) {
      priority = 'high';
    }

    // Instead of hardcoded text, use translation keys and data
    console.log('[NotificationService] Creating subscription update notification with locale:', locale);
    return this.createNotification(userId, 'subscription_update', 'subscription_update.title', 'subscription_update.message', {
      data: {
        updatedBy: updatedBy || '',
        changes: changes.length ? changes.join(', ') : '',
        oldPlan,
        newPlan,
        oldStatus,
        newStatus,
        oldEndDate: oldEndDate?.toISOString(),
        newEndDate: newEndDate?.toISOString(),
        oldPaymentStatus,
        newPaymentStatus,
        billingCycle,
        customerName: updateData.customerName || 'User'
      },
      entity_type: 'subscription',
      entity_id: userId,
      priority,
      category: 'subscription',
      link: DASHBOARD_ROUTES.SETTINGS.url as string,
      language,
      useAI
    });
  }

  /**
   * Create notification for subscription activation
   */
  static async createSubscriptionActivationNotification(
    userId: number,
    planData: {
      plan: string;
      status: string;
      endDate?: Date;
      billingCycle?: string;
      activatedBy: string;
      language?: 'en' | 'bn';
      useAI?: boolean;
      locale?: string;
    }
  ): Promise<{ success: boolean; notification?: any; error?: string }> {
    const {
      plan,
      status,
      endDate,
      billingCycle,
      activatedBy,
      language = 'en',
      useAI = true,
      locale
    } = planData;
    
    return this.createNotification(userId, 'subscription_activated', 'subscription_activated.title', 'subscription_activated.message', {
      data: {
        plan,
        status,
        endDate: endDate?.toISOString(),
        billingCycle,
        activatedBy
      },
      entity_type: 'subscription',
      entity_id: userId,
      priority: 'high',
      category: 'subscription',
      link: DASHBOARD_ROUTES.SETTINGS.url as string,
      language,
      useAI
    });
  }

  /**
   * Create notification for subscription deactivation
   */
  static async createSubscriptionDeactivationNotification(
    userId: number,
    planData: {
      plan: string;
      status: string;
      deactivatedBy: string;
      reason?: string;
      language?: 'en' | 'bn';
      useAI?: boolean;
      locale?: string;
    }
  ): Promise<{ success: boolean; notification?: any; error?: string }> {
    const {
      plan,
      status,
      deactivatedBy,
      reason,
      language = 'en',
      useAI = true,
      locale
    } = planData;
    
    return this.createNotification(userId, 'subscription_deactivated', 'subscription_deactivated.title', 'subscription_deactivated.message', {
      data: {
        plan,
        status,
        deactivatedBy,
        reason
      },
      entity_type: 'subscription',
      entity_id: userId,
      priority: 'urgent',
      category: 'subscription',
      link: DASHBOARD_ROUTES.SETTINGS.url as string,
      language,
      useAI
    });
  }

  /**
   * Create notification for subscription expiration
   */
  static async createSubscriptionExpirationNotification(
    userId: number,
    planData: {
      plan: string;
      expiredDate: Date;
      language?: 'en' | 'bn';
      useAI?: boolean;
      locale?: string;
    }
  ): Promise<{ success: boolean; notification?: any; error?: string }> {
    const {
      plan,
      expiredDate,
      language = 'en',
      useAI = true,
      locale
    } = planData;
    
    return this.createNotification(userId, 'subscription_expired', 'subscription_expired.title', 'subscription_expired.message', {
      data: {
        plan,
        expiredDate: expiredDate.toISOString()
      },
      entity_type: 'subscription',
      entity_id: userId,
      priority: 'urgent',
      category: 'subscription',
      link: DASHBOARD_ROUTES.SETTINGS.url as string,
      language,
      useAI
    });
  }

  /**
   * Create AI-powered notification with automatic language detection
   */
  static async createAINotification(
    userId: number,
    type: string,
    title: string,
    message: string,
    data: Record<string, any>,
    options: {
      entity_type?: string;
      entity_id?: number;
      priority?: 'low' | 'normal' | 'high' | 'urgent';
      category?: string;
      link?: string;
      language?: 'en' | 'bn';
      useAI?: boolean;
      locale?: string;
    } = {}
  ): Promise<{ success: boolean; notification?: any; error?: string }> {
    // Auto-detect language if not provided
    let language = options.language || 'en';
    return this.createNotification(userId, type, title, message, {
      ...options,
      data,
      language,
      useAI: options.useAI !== false // Default to true
    });
  }

  /**
   * EXAMPLE: How to use AI-powered notifications
   * 
   * // Example 1: Create subscription update notification with AI (English)
   * await NotificationService.createSubscriptionUpdateNotification(userId, {
   *   oldPlan: 'FREE',
   *   newPlan: 'PRO',
   *   oldStatus: 'active',
   *   newStatus: 'active',
   *   updatedBy: 'Admin User',
   *   language: 'en',
   *   useAI: true
   * });
   * 
   * // Example 2: Create subscription update notification with AI (Bangla)
   * await NotificationService.createSubscriptionUpdateNotification(userId, {
   *   oldPlan: 'FREE',
   *   newPlan: 'PRO',
   *   oldStatus: 'active',
   *   newStatus: 'active',
   *   updatedBy: 'Admin User',
   *   language: 'bn',
   *   useAI: true
   * });
   * 
   * // Example 3: Create custom AI notification
   * await NotificationService.createAINotification(userId, 'custom_type', 'Custom Title', 'Default message', {
   *   customData: 'value',
   *   userId: userId
   * }, {
   *   priority: 'high',
   *   category: 'custom',
   *   language: 'en',
   *   useAI: true
   * });
   * 
   * // Example 4: Create notification without AI (fallback to default)
   * await NotificationService.createSubscriptionActivationNotification(userId, {
   *   plan: 'PRO',
   *   status: 'active',
   *   activatedBy: 'System',
   *   useAI: false // Disable AI
   * });
   */

  /**
   * Get notifications for a user
   */
  static async getUserNotifications(
    userId: number,
    options: {
      page?: number;
      limit?: number;
      is_read?: boolean;
      category?: string;
      priority?: string;
    } = {}
  ): Promise<{ success: boolean; notifications?: any[]; total?: number; error?: string }> {
    try {
      const page = options.page || 1;
      const limit = options.limit || 20;
      const skip = (page - 1) * limit;

      const where: any = { user_id: userId };

      if (options.is_read !== undefined) {
        where.is_read = options.is_read;
      }

      if (options.category) {
        where.category = options.category;
      }

      if (options.priority) {
        where.priority = options.priority;
      }

      const [notifications, total] = await Promise.all([
        db.notification.findMany({
          where,
          orderBy: { created_at: 'desc' },
          skip,
          take: limit,
        }),
        db.notification.count({ where }),
      ]);

      // Parse the JSON data for each notification
      const parsedNotifications = notifications.map((notification: any) => ({
        ...notification,
        data: notification.data ? (() => {
          try {
            return JSON.parse(notification.data);
          } catch (error) {
            console.error('[NotificationService] Error parsing notification data:', error);
            return null;
          }
        })() : null,
      }));

      return {
        success: true,
        notifications: parsedNotifications,
        total,
      };
    } catch (error) {
      console.error('[NotificationService] Error getting user notifications:', error);
      return { success: false, error: 'Failed to get notifications' };
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(
    notificationId: number,
    userId: number
  ): Promise<{ success: boolean; error?: string }> {
    try {
      await db.notification.updateMany({
        where: {
          id: notificationId,
          user_id: userId,
        },
        data: {
          is_read: true,
          read_at: new Date(),
        },
      });

      return { success: true };
    } catch (error) {
      console.error('[NotificationService] Error marking notification as read:', error);
      return { success: false, error: 'Failed to mark notification as read' };
    }
  }

  /**
   * Mark all notifications as read for a user
   */
  static async markAllAsRead(
    userId: number,
    category?: string
  ): Promise<{ success: boolean; updatedCount?: number; error?: string }> {
    try {
      const where: any = { user_id: userId, is_read: false };
      if (category) {
        where.category = category;
      }

      const result = await db.notification.updateMany({
        where,
        data: {
          is_read: true,
          read_at: new Date(),
        },
      });

      return { success: true, updatedCount: result.count };
    } catch (error) {
      console.error('[NotificationService] Error marking all notifications as read:', error);
      return { success: false, error: 'Failed to mark all notifications as read' };
    }
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(
    notificationId: number,
    userId: number
  ): Promise<{ success: boolean; error?: string }> {
    try {
      await db.notification.deleteMany({
        where: {
          id: notificationId,
          user_id: userId,
        },
      });

      return { success: true };
    } catch (error) {
      console.error('[NotificationService] Error deleting notification:', error);
      return { success: false, error: 'Failed to delete notification' };
    }
  }

  /**
   * Get notification statistics for a user
   */
  static async getNotificationStats(userId: number): Promise<{ success: boolean; stats?: any; error?: string }> {
    try {
      const [
        total,
        unread,
        read,
        urgent,
        high,
        normal,
        low,
        today,
        thisWeek,
        thisMonth,
      ] = await Promise.all([
        db.notification.count({ where: { user_id: userId } }),
        db.notification.count({ where: { user_id: userId, is_read: false } }),
        db.notification.count({ where: { user_id: userId, is_read: true } }),
        db.notification.count({ where: { user_id: userId, priority: 'urgent' } }),
        db.notification.count({ where: { user_id: userId, priority: 'high' } }),
        db.notification.count({ where: { user_id: userId, priority: 'normal' } }),
        db.notification.count({ where: { user_id: userId, priority: 'low' } }),
        db.notification.count({
          where: {
            user_id: userId,
            created_at: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
          },
        }),
        db.notification.count({
          where: {
            user_id: userId,
            created_at: { gte: new Date(new Date().setDate(new Date().getDate() - 7)) },
          },
        }),
        db.notification.count({
          where: {
            user_id: userId,
            created_at: { gte: new Date(new Date().setDate(1)) },
          },
        }),
      ]);

      const stats = {
        total,
        unread,
        read,
        urgent,
        high,
        normal,
        low,
        today,
        thisWeek,
        thisMonth,
      };

      return { success: true, stats };
    } catch (error) {
      console.error('[NotificationService] Error getting notification stats:', error);
      return { success: false, error: 'Failed to get notification statistics' };
    }
  }
} 