import { db } from '@/app/[locale]/lib/db';
import { validatePhoneNumber } from '@/app/[locale]/lib/utils';
import { v4 as uuidv4 } from 'uuid';

export interface ChatMessage {
  id: number;
  session_id: string;
  store_id: number;
  user_id?: number | null;
  guest_id?: string | null;
  phone?: string | null;
  role: 'user' | 'assistant';
  content: string;
  message_type: 'text' | 'order_form' | 'order_created';
  order_id?: number | null;
  order_data?: string | null;
  ai_context?: string | null;
  tokens_used?: number | null;
  is_processed: boolean;
  processing_time?: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface ChatSession {
  session_id: string;
  store_id: number;
  user_id?: number;
  guest_id?: string;
  phone?: string;
  messages: ChatMessage[];
  order_data?: any;
}

export interface OrderFormData {
  name: string;
  phone: string;
  address: string;
  district: string;
  alternative_phone?: string;
  email?: string;
  item_description: string;
  order_notes?: string;
  total_amount?: number;
}

export class AIChatService {
  /**
   * Generate guest ID from IP address
   */
  static generateGuestId(ipAddress?: string): string {
    if (!ipAddress || ipAddress === '::1' || ipAddress === '127.0.0.1') {
      // Generate a random guest ID if no IP is available or if it's localhost
      return `guest_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`;
    }
    
    // Handle IPv6 addresses
    if (ipAddress.includes(':')) {
      // For IPv6, use a simple hash of the address
      const hash = ipAddress.split('').reduce((acc, char) => {
        return acc + char.charCodeAt(0);
      }, 0);
      return `guest_${hash}_${Date.now()}`;
    }
    
    // Handle IPv4 addresses
    const hash = ipAddress.split('.').reduce((acc, octet) => {
      return acc + parseInt(octet, 10);
    }, 0);
    
    return `guest_${hash}_${Date.now()}`;
  }

  /**
   * Get or create a chat session
   */
  static async getOrCreateSession(
    storeId: number,
    sessionId?: string,
    userId?: number,
    guestId?: string,
    phone?: string,
    ipAddress?: string
  ): Promise<ChatSession> {
    try {
      console.log('[AIChatService] getOrCreateSession called with:', {
        storeId,
        sessionId,
        userId,
        guestId,
        phone,
        ipAddress
      });

      // Generate session ID if not provided
      const finalSessionId = sessionId || uuidv4();
      console.log('[AIChatService] Final session ID:', finalSessionId);
      
      // Generate guest ID from IP if not provided and user is not authenticated
      const finalGuestId = guestId || (!userId && ipAddress) 
        ? this.generateGuestId(ipAddress)
        : guestId;
      
      console.log('[AIChatService] Final guest ID:', finalGuestId);
      
      // Get existing messages for this session
      const messages = await db.chatMessage.findMany({
        where: {
          session_id: finalSessionId,
          store_id: storeId,
        },
        orderBy: {
          created_at: 'asc',
        },
      });

      console.log('[AIChatService] Found messages:', messages.length, 'for session:', finalSessionId);

      return {
        session_id: finalSessionId,
        store_id: storeId,
        user_id: userId,
        guest_id: finalGuestId,
        phone,
        messages: messages as ChatMessage[],
      };
    } catch (error) {
      console.error('[AIChatService] Error getting/creating session:', error);
      throw new Error('Failed to get or create chat session');
    }
  }

  /**
   * Save a message to the database
   */
  static async saveMessage(
    sessionId: string,
    storeId: number,
    role: 'user' | 'assistant',
    content: string,
    messageType: 'text' | 'order_form' | 'order_created' = 'text',
    userId?: number,
    guestId?: string,
    phone?: string,
    orderId?: number,
    orderData?: string,
    aiContext?: string,
    tokensUsed?: number,
    processingTime?: number
  ): Promise<ChatMessage> {
    try {
      console.log('[AIChatService] saveMessage called with:', {
        sessionId,
        storeId,
        role,
        content: content.substring(0, 50) + '...',
        messageType,
        userId,
        guestId,
        phone
      });

      const message = await db.chatMessage.create({
        data: {
          session_id: sessionId,
          store_id: storeId,
          user_id: userId,
          guest_id: guestId,
          phone,
          role,
          content,
          message_type: messageType,
          order_id: orderId,
          order_data: orderData,
          ai_context: aiContext,
          tokens_used: tokensUsed,
          is_processed: true,
          processing_time: processingTime,
        },
      });

      console.log('[AIChatService] Message saved successfully:', message.id);

      return message as ChatMessage;
    } catch (error) {
      console.error('[AIChatService] Error saving message:', error);
      throw new Error('Failed to save chat message');
    }
  }

  /**
   * Get chat history for context
   */
  static async getChatHistory(sessionId: string, storeId: number, limit: number = 10): Promise<ChatMessage[]> {
    try {
      const messages = await db.chatMessage.findMany({
        where: {
          session_id: sessionId,
          store_id: storeId,
        },
        orderBy: {
          created_at: 'desc',
        },
        take: limit,
      });

      return messages.reverse() as ChatMessage[]; // Return in chronological order
    } catch (error) {
      console.error('[AIChatService] Error getting chat history:', error);
      throw new Error('Failed to get chat history');
    }
  }

  /**
   * Get recent sessions for a guest (by IP hash)
   */
  static async getRecentGuestSessions(storeId: number, ipAddress: string, limit: number = 5): Promise<ChatSession[]> {
    try {
      const guestIdPrefix = this.generateGuestId(ipAddress).split('_')[0] + '_' + this.generateGuestId(ipAddress).split('_')[1];
      
      // Get unique session IDs for this guest
      const messages = await db.chatMessage.findMany({
        where: {
          store_id: storeId,
          guest_id: {
            startsWith: guestIdPrefix,
          },
        },
        select: {
          session_id: true,
        },
        distinct: ['session_id'],
        orderBy: {
          created_at: 'desc',
        },
        take: limit,
      });

      const sessionDetails = await Promise.all(
        messages.map(async (msg: { session_id: string }) => {
          const sessionMessages = await this.getChatHistory(msg.session_id, storeId, 50);
          return {
            session_id: msg.session_id,
            store_id: storeId,
            messages: sessionMessages,
          } as ChatSession;
        })
      );

      return sessionDetails;
    } catch (error) {
      console.error('[AIChatService] Error getting recent guest sessions:', error);
      throw new Error('Failed to get recent guest sessions');
    }
  }

  /**
   * Generate AI response with context and memory
   */
  static async generateResponse(
    sessionId: string,
    storeId: number,
    userMessage: string,
    userId?: number,
    guestId?: string,
    phone?: string,
    ipAddress?: string
  ): Promise<{ response: string; orderData?: OrderFormData; shouldCreateOrder: boolean }> {
    const startTime = Date.now();
    
    try {
      // Get chat history for context
      const history = await this.getChatHistory(sessionId, storeId, 20);
      
      // Get store information
      const store = await db.stores.findUnique({
        where: { id: storeId },
        select: { name: true, url: true },
      });

      // Build conversation context
      const conversationHistory = history.map(msg => `${msg.role}: ${msg.content}`).join('\n');
      
      // Use conversation-based intent detection
      const conversationContext = this.analyzeConversationContext(history, userMessage);
      console.log('[AIChatService] Conversation context:', conversationContext);
      
      // Check if user is confirming an order
      const isConfirmingOrder = this.isConfirmingOrder(history, userMessage);
      
      let aiResponse = '';
      let shouldCreateOrder = false;
      let orderData: OrderFormData | undefined;

      if (isConfirmingOrder) {
        // User is confirming the order, create it
        const orderDataFromHistory = this.extractOrderDataFromHistory(history);
        if (orderDataFromHistory) {
          console.log('[AIChatService] User confirmed order, creating with data:', orderDataFromHistory);
          const orderResult = await this.createOrderFromChat(
            sessionId,
            storeId,
            orderDataFromHistory,
            userId,
            guestId
          );
          
          if (orderResult.success) {
            aiResponse = `✅ **অর্ডার সফলভাবে তৈরি হয়েছে!**\n\n` +
                        `🎉 আপনার অর্ডার তৈরি হয়েছে। অর্ডার আইডি: **${orderResult.orderId}**\n\n` +
                        `📞 আমরা শীঘ্রই ${orderDataFromHistory.phone} নম্বরে যোগাযোগ করব আপনার অর্ডার নিশ্চিত করার জন্য।\n\n` +
                        `${store?.name || 'আমাদের স্টোর'} বেছে নেওয়ার জন্য ধন্যবাদ!`;
            shouldCreateOrder = false;
          } else {
            aiResponse = `❌ দুঃখিত, আপনার অর্ডার তৈরি করতে সমস্যা হয়েছে: ${orderResult.message}। অনুগ্রহ করে আবার চেষ্টা করুন বা সাপোর্টে যোগাযোগ করুন।`;
            shouldCreateOrder = false;
          }
        } else {
          aiResponse = `আমি অর্ডার নিশ্চিত করার জন্য তথ্য খুঁজে পাচ্ছি না। অনুগ্রহ করে আবার অর্ডার প্রক্রিয়া শুরু করুন।`;
          shouldCreateOrder = false;
        }
      } else if (conversationContext.intent === 'create_order' || this.isCollectingOrderInfo(history)) {
        // Handle order creation flow
        const orderFlow = this.handleOrderFlow(history, userMessage, store?.name || 'our store');
        aiResponse = orderFlow.response;
        shouldCreateOrder = orderFlow.shouldCreateOrder;
        orderData = orderFlow.orderData;
      } else if (conversationContext.intent === 'product_inquiry') {
        // Handle product inquiries naturally
        aiResponse = this.handleProductInquiry(userMessage, conversationContext, store?.name || 'our store');
      } else {
        // General conversation
        aiResponse = `হ্যালো! আমি ${store?.name || 'আমাদের স্টোর'}-এর AI সহকারী। আমি আপনাকে আমাদের পণ্য এবং পরিষেবা সম্পর্কে প্রশ্নে সাহায্য করতে পারি, বা অর্ডার দিতে সাহায্য করতে পারি। আপনি কী জানতে চান?`;
      }

      const processingTime = Date.now() - startTime;

      // Save user message
      await this.saveMessage(
        sessionId,
        storeId,
        'user',
        userMessage,
        'text',
        userId,
        guestId,
        phone
      );

      // Save AI response
      await this.saveMessage(
        sessionId,
        storeId,
        'assistant',
        aiResponse,
        'text',
        userId,
        guestId,
        phone,
        undefined,
        undefined,
        JSON.stringify({ conversationHistory, userMessage }),
        aiResponse.length,
        processingTime
      );

      return {
        response: aiResponse,
        orderData,
        shouldCreateOrder,
      };
    } catch (error) {
      console.error('[AIChatService] Error generating response:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  /**
   * Analyze conversation context to understand user intent
   */
  private static analyzeConversationContext(history: ChatMessage[], userMessage: string): {
    intent: string;
    confidence: number;
    context: any;
  } {
    const messageLower = userMessage.toLowerCase();
    const recentMessages = history.slice(-3).map(msg => msg.content.toLowerCase());
    
    // Check if we're already in an order flow
    if (this.isCollectingOrderInfo(history)) {
      return { intent: 'provide_order_info', confidence: 0.9, context: {} };
    }
    
    // Check for order creation intent
    const orderPatterns = [
      /(?:want|need|would like|can you|please).*(?:order|buy|purchase|get)/i,
      /(?:order|buy|purchase|get).*(?:for me|please|now)/i,
      /(?:create|make|place).*(?:order|purchase)/i,
      /(?:অর্ডার|কিনতে|কিনব|কিনবো).*(?:দিতে|করতে|চাই|হবে)/i,
      /(?:দিতে|করতে|চাই|হবে).*(?:অর্ডার|কিনতে)/i
    ];
    
    for (const pattern of orderPatterns) {
      if (pattern.test(userMessage)) {
        return { intent: 'create_order', confidence: 0.8, context: {} };
      }
    }
    
    // Check for product inquiries
    const productKeywords = [
      'price', 'cost', 'available', 'have', 'sell', 'product', 'item',
      'দাম', 'কত', 'আছে', 'বিক্রি', 'পণ্য', 'জিনিস'
    ];
    
    const hasProductKeywords = productKeywords.some(keyword => 
      messageLower.includes(keyword) || recentMessages.some(msg => msg.includes(keyword))
    );
    
    if (hasProductKeywords) {
      return { intent: 'product_inquiry', confidence: 0.7, context: { productKeywords } };
    }
    
    // Check for general questions
    if (messageLower.includes('?') || 
        messageLower.includes('কী') || 
        messageLower.includes('কিভাবে') || 
        messageLower.includes('কেমন')) {
      return { intent: 'general_question', confidence: 0.6, context: {} };
    }
    
    return { intent: 'general_conversation', confidence: 0.5, context: {} };
  }

  /**
   * Handle product inquiries naturally
   */
  private static handleProductInquiry(userMessage: string, context: any, storeName: string): string {
    const messageLower = userMessage.toLowerCase();
    
    // Check for specific product mentions
    const productMentions = this.extractProductMentions(userMessage);
    
    if (productMentions.length > 0) {
      const product = productMentions[0];
      return `আমাদের কাছে ${product} আছে! 🎉\n\n` +
             `আপনি কোন সাইজ বা মডেল চান? অথবা দাম জানতে চান? আমি আপনাকে সাহায্য করতে পারি।\n\n` +
             `অর্ডার দিতে চাইলে আপনার নাম, ফোন নম্বর, এবং ঠিকানা জানান।`;
    }
    
    // Check for price inquiries
    if (messageLower.includes('price') || messageLower.includes('cost') || messageLower.includes('দাম') || messageLower.includes('কত')) {
      return `আমাদের বিভিন্ন পণ্যের বিভিন্ন দাম আছে। কোন পণ্যের দাম জানতে চান?\n\n` +
             `আপনি পণ্যের নাম বললে আমি দাম জানাতে পারি।`;
    }
    
    // Check for availability
    if (messageLower.includes('available') || messageLower.includes('have') || messageLower.includes('আছে')) {
      return `আমাদের কাছে অনেক ধরনের পণ্য আছে! 📦\n\n` +
             `• কাপড়-চোপড় (শার্ট, প্যান্ট, জুতা)\n` +
             `• ইলেকট্রনিক্স (ফোন, ল্যাপটপ)\n` +
             `• অন্যান্য পণ্য\n\n` +
             `কোন পণ্য দেখতে চান?`;
    }
    
    // General product response
    return `আমাদের কাছে অনেক ধরনের পণ্য আছে! আপনি কী খুঁজছেন?\n\n` +
           `আপনি পণ্যের নাম বললে আমি দাম এবং সাইজ জানাতে পারি। অথবা অর্ডার দিতে সাহায্য করতে পারি।`;
  }

  /**
   * Extract product mentions from user message
   */
  private static extractProductMentions(userMessage: string): string[] {
    const commonProducts = [
      'shirt', 'pant', 'dress', 'shoes', 'phone', 'laptop', 'watch', 'bag',
      'শার্ট', 'প্যান্ট', 'ড্রেস', 'জুতা', 'ফোন', 'ল্যাপটপ', 'ঘড়ি', 'ব্যাগ',
      'tommy', 'nike', 'adidas', 'samsung', 'iphone', 'hp', 'dell'
    ];
    
    const mentions: string[] = [];
    const messageLower = userMessage.toLowerCase();
    
    for (const product of commonProducts) {
      if (messageLower.includes(product.toLowerCase())) {
        mentions.push(product);
      }
    }
    
    return mentions;
  }

  /**
   * Check if user is confirming an order
   */
  private static isConfirmingOrder(history: ChatMessage[], userMessage: string): boolean {
    if (history.length === 0) return false;
    
    const userMessageLower = userMessage.toLowerCase();
    
    // Check if the last assistant message was asking for confirmation
    const lastAssistantMessage = history[history.length - 1];
    if (lastAssistantMessage.role !== 'assistant') return false;
    
    const isAskingForConfirmation = lastAssistantMessage.content.toLowerCase().includes('confirm') || 
                                   lastAssistantMessage.content.toLowerCase().includes('summary') ||
                                   lastAssistantMessage.content.toLowerCase().includes('নিশ্চিত') ||
                                   lastAssistantMessage.content.toLowerCase().includes('সারসংক্ষেপ');
    
    if (!isAskingForConfirmation) return false;
    
    // Check for confirmation responses (English + Bengali)
    const confirmationPatterns = [
      /^(yes|yep|yup|yeah|sure|ok|okay|correct|right|confirm|proceed|create|submit)$/i,
      /^(that's correct|that is correct|looks good|sounds good|perfect|fine|alright)$/i,
      /^(হ্যাঁ|হ্যাঁ|ঠিক|ঠিক আছে|ঠিক আছে|সঠিক|নিশ্চিত|করুন|তৈরি করুন|জমা দিন)$/i,
      /^(ঠিক আছে|সব ঠিক|মোটামুটি ঠিক|ঠিক আছে|ঠিক আছে)$/i
    ];
    
    return confirmationPatterns.some(pattern => pattern.test(userMessageLower.trim()));
  }

  /**
   * Check if we're currently collecting order information
   */
  private static isCollectingOrderInfo(history: ChatMessage[]): boolean {
    if (history.length === 0) return false;
    
    const lastMessage = history[history.length - 1];
    if (lastMessage.role !== 'assistant') return false;
    
    const orderInfoKeywords = [
      'name', 'phone', 'address', 'district', 'item', 'description',
      'what is your', 'please provide', 'i need', 'tell me',
      'নাম', 'ফোন', 'ঠিকানা', 'জেলা', 'পণ্য', 'বর্ণনা',
      'আপনার নাম', 'অনুগ্রহ করে', 'আমার দরকার', 'বলুন'
    ];
    
    return orderInfoKeywords.some(keyword => 
      lastMessage.content.toLowerCase().includes(keyword)
    );
  }

  /**
   * Extract order data from conversation history
   */
  private static extractOrderDataFromHistory(history: ChatMessage[]): OrderFormData | null {
    const orderData: Partial<OrderFormData> = {};
    
    // Look through recent messages for order information
    for (const message of history.slice(-10)) {
      if (message.role === 'user') {
        const extracted = this.extractInfoFromMessage(message.content);
        Object.assign(orderData, extracted);
      }
    }
    
    // Check if we have all required fields
    if (orderData.name && orderData.phone && orderData.address && orderData.district && orderData.item_description) {
      return orderData as OrderFormData;
    }
    
    return null;
  }

  /**
   * Handle the order creation flow
   */
  private static handleOrderFlow(
    history: ChatMessage[], 
    userMessage: string, 
    storeName: string
  ): { response: string; shouldCreateOrder: boolean; orderData?: OrderFormData } {
    
    // Extract any information from the current message
    const extractedInfo = this.extractInfoFromMessage(userMessage);
    console.log('[AIChatService] Extracted info from message:', extractedInfo);
    
    // Check what information we already have
    const existingInfo = this.extractExistingInfo(history);
    console.log('[AIChatService] Existing info from history:', existingInfo);
    
    // Combine existing and new information
    const combinedInfo = { ...existingInfo, ...extractedInfo };
    console.log('[AIChatService] Combined info:', combinedInfo);
    
    // Check what's missing
    const missingFields = this.getMissingFields(combinedInfo);
    console.log('[AIChatService] Missing fields:', missingFields);
    
    if (missingFields.length === 0) {
      // We have all the information, create the order
      return {
        response: `Perfect! I have all the information needed to create your order. Here's what I have:\n\n` +
                 `Name: ${combinedInfo.name}\n` +
                 `Phone: ${combinedInfo.phone}\n` +
                 `Address: ${combinedInfo.address}\n` +
                 `District: ${combinedInfo.district}\n` +
                 `Items: ${combinedInfo.item_description}\n\n` +
                 `I'll create your order now. You'll receive a confirmation shortly!`,
        shouldCreateOrder: true,
        orderData: combinedInfo as OrderFormData
      };
    } else {
      // Ask for missing information
      const nextField = missingFields[0];
      const response = this.getQuestionForField(nextField, combinedInfo, storeName);
      
      return {
        response,
        shouldCreateOrder: false
      };
    }
  }

  /**
   * Extract information from user message
   */
  private static extractInfoFromMessage(message: string): Partial<OrderFormData> {
    const info: Partial<OrderFormData> = {};
    const messageLower = message.toLowerCase();
    
    console.log('[AIChatService] Extracting info from message:', message);
    
    // Extract phone number (11 digits)
    const phoneMatch = message.match(/(\d{11})/);
    if (phoneMatch) {
      info.phone = phoneMatch[1];
      console.log('[AIChatService] Extracted phone:', info.phone);
    }
    
    // Extract name from various patterns
    const namePatterns = [
      /name\s*:\s*["']?([^",\n]+)["']?/i,
      /my name is\s+([a-zA-Z\s]+)/i,
      /i am\s+([a-zA-Z\s]+)/i,
      /name\s+is\s+([a-zA-Z\s]+)/i
    ];
    
    for (const pattern of namePatterns) {
      const match = message.match(pattern);
      if (match) {
        info.name = match[1].trim();
        console.log('[AIChatService] Extracted name:', info.name);
        break;
      }
    }
    
    // Extract address from various patterns
    const addressPatterns = [
      /address\s*:\s*([^,\n]+)/i,
      /live in\s+([^,\n]+)/i,
      /at\s+([^,\n]+)/i,
      /address\s+is\s+([^,\n]+)/i
    ];
    
    for (const pattern of addressPatterns) {
      const match = message.match(pattern);
      if (match) {
        info.address = match[1].trim();
        console.log('[AIChatService] Extracted address:', info.address);
        break;
      }
    }
    
    // Extract district from various patterns
    const districtPatterns = [
      /district\s*:\s*([^,\n]+)/i,
      /zilla\s*:\s*([^,\n]+)/i,
      /thana\s*:\s*([^,\n]+)/i,
      /district\s+is\s+([^,\n]+)/i,
      /zilla\s+is\s+([^,\n]+)/i,
      /thana\s+is\s+([^,\n]+)/i
    ];
    
    for (const pattern of districtPatterns) {
      const match = message.match(pattern);
      if (match) {
        info.district = match[1].trim();
        console.log('[AIChatService] Extracted district:', info.district);
        break;
      }
    }
    
    // Extract size and product information
    let sizeInfo = '';
    let productInfo = '';
    
    // Extract size
    const sizeMatch = message.match(/size\s*:\s*([^,\n]+)/i);
    if (sizeMatch) {
      sizeInfo = sizeMatch[1].trim();
      console.log('[AIChatService] Extracted size:', sizeInfo);
    }
    
    // Extract product names (common product keywords)
    const productKeywords = [
      'laptop', 'phone', 'mobile', 'shirt', 'pant', 'dress', 'shoes', 'bag', 'watch',
      'book', 'pen', 'pencil', 'notebook', 'bottle', 'cup', 'plate', 'spoon', 'fork',
      'toy', 'game', 'camera', 'headphone', 'speaker', 'charger', 'cable', 'adapter'
    ];
    
    for (const keyword of productKeywords) {
      if (messageLower.includes(keyword)) {
        productInfo = keyword;
        console.log('[AIChatService] Extracted product:', productInfo);
        break;
      }
    }
    
    // Combine size and product info for item description
    if (sizeInfo || productInfo) {
      const itemParts = [];
      if (productInfo) itemParts.push(productInfo);
      if (sizeInfo) itemParts.push(`Size: ${sizeInfo}`);
      
      info.item_description = itemParts.join(', ');
      console.log('[AIChatService] Combined item description:', info.item_description);
    } else {
      // Extract item description from various patterns
      const itemPatterns = [
        /item\s*:\s*([^,\n]+)/i,
        /items\s*:\s*([^,\n]+)/i,
        /want\s+to\s+(?:buy|order|get)\s+([^,\n]+)/i,
        /need\s+([^,\n]+)/i,
        /buy\s+([^,\n]+)/i,
        /order\s+([^,\n]+)/i
      ];
      
      for (const pattern of itemPatterns) {
        const match = message.match(pattern);
        if (match) {
          info.item_description = match[1].trim();
          console.log('[AIChatService] Extracted item description:', info.item_description);
          break;
        }
      }
    }
    
    // If no specific patterns match, try to extract from general context
    if (!info.name && messageLower.includes('name')) {
      const words = message.split(/\s+/);
      const nameIndex = words.findIndex(word => word.toLowerCase().includes('name'));
      if (nameIndex !== -1 && nameIndex + 1 < words.length) {
        info.name = words[nameIndex + 1].replace(/[",]/g, '');
        console.log('[AIChatService] Extracted name from context:', info.name);
      }
    }
    
    if (!info.phone && messageLower.includes('phone')) {
      const phoneMatch = message.match(/phone\s*:\s*(\d+)/i);
      if (phoneMatch) {
        info.phone = phoneMatch[1];
        console.log('[AIChatService] Extracted phone from context:', info.phone);
      }
    }
    
    if (!info.address && messageLower.includes('address')) {
      const addressMatch = message.match(/address\s*:\s*([^,\n]+)/i);
      if (addressMatch) {
        info.address = addressMatch[1].trim();
        console.log('[AIChatService] Extracted address from context:', info.address);
      }
    }
    
    if (!info.district && (messageLower.includes('district') || messageLower.includes('zilla') || messageLower.includes('thana'))) {
      const districtMatch = message.match(/(?:district|zilla|thana)\s*:\s*([^,\n]+)/i);
      if (districtMatch) {
        info.district = districtMatch[1].trim();
        console.log('[AIChatService] Extracted district from context:', info.district);
      }
    }
    
    console.log('[AIChatService] Final extracted info:', info);
    return info;
  }

  /**
   * Extract existing information from conversation history
   */
  private static extractExistingInfo(history: ChatMessage[]): Partial<OrderFormData> {
    const info: Partial<OrderFormData> = {};
    
    // Look for information in previous assistant messages
    for (const msg of history) {
      if (msg.role === 'assistant') {
        const extracted = this.extractInfoFromMessage(msg.content);
        Object.assign(info, extracted);
      }
    }
    
    return info;
  }

  /**
   * Get missing required fields
   */
  private static getMissingFields(info: Partial<OrderFormData>): string[] {
    const requiredFields = ['name', 'phone', 'address', 'district', 'item_description'];
    return requiredFields.filter(field => !info[field as keyof OrderFormData]);
  }

  /**
   * Get appropriate question for missing field
   */
  private static getQuestionForField(
    field: string, 
    existingInfo: Partial<OrderFormData>, 
    storeName: string
  ): string {
    const questions = {
      name: "What's your name?",
      phone: "What's your phone number?",
      address: "What's your delivery address?",
      district: "Which district do you live in?",
      item_description: "What items would you like to order?"
    };
    
    const question = questions[field as keyof typeof questions] || `Please provide your ${field}.`;
    
    if (Object.keys(existingInfo).length === 0) {
      return `Great! I'd be happy to help you place an order with ${storeName}. ${question}`;
    }
    
    return question;
  }

  /**
   * Create order from chat conversation
   */
  static async createOrderFromChat(
    sessionId: string,
    storeId: number,
    orderData: OrderFormData,
    userId?: number,
    guestId?: string
  ): Promise<{ success: boolean; orderId?: number; message: string }> {
    try {
      console.log('[AIChatService] Creating order from chat:', orderData);
      
      // Create the order in the database
      const order = await db.orders.create({
        data: {
          name: orderData.name,
          phone: orderData.phone,
          address: orderData.address,
          district: orderData.district,
          alternative_phone: orderData.alternative_phone,
          email: orderData.email,
          item_description: orderData.item_description,
          order_notes: orderData.order_notes,
          total_amount: orderData.total_amount,
          order_status: 'pending',
          order_date: new Date(),
          store_id: storeId,
          origin: 'ai_chat',
          visitor_info: JSON.stringify({
            session_id: sessionId,
            guest_id: guestId,
            user_id: userId,
            source: 'ai_chat'
          })
        }
      });

      // Save a message indicating order was created
      await this.saveMessage(
        sessionId,
        storeId,
        'assistant',
        `Order created successfully! Order ID: ${order.id}. We'll contact you soon to confirm your order.`,
        'order_created',
        userId,
        guestId,
        undefined,
        order.id,
        JSON.stringify(orderData)
      );

      return {
        success: true,
        orderId: order.id,
        message: `Order created successfully! Order ID: ${order.id}`,
      };
    } catch (error) {
      console.error('[AIChatService] Error creating order from chat:', error);
      return {
        success: false,
        message: 'Failed to create order: ' + (error instanceof Error ? error.message : 'Unknown error'),
      };
    }
  }

  /**
   * Delete a chat session and all its messages
   */
  static async deleteSession(sessionId: string, storeId: number): Promise<void> {
    try {
      await db.chatMessage.deleteMany({
        where: {
          session_id: sessionId,
          store_id: storeId,
        },
      });
    } catch (error) {
      console.error('[AIChatService] Error deleting session:', error);
      throw new Error('Failed to delete chat session');
    }
  }

  /**
   * Get chat statistics for a store
   */
  static async getChatStats(storeId: number): Promise<{
    totalSessions: number;
    totalMessages: number;
    totalOrders: number;
    averageResponseTime: number;
  }> {
    try {
      const [
        totalSessions,
        totalMessages,
        totalOrders,
        avgResponseTime,
      ] = await Promise.all([
        db.chatMessage.groupBy({
          by: ['session_id'],
          where: { store_id: storeId },
          _count: { session_id: true },
        }),
        db.chatMessage.count({
          where: { store_id: storeId },
        }),
        db.chatMessage.count({
          where: {
            store_id: storeId,
            message_type: 'order_created',
          },
        }),
        db.chatMessage.aggregate({
          where: {
            store_id: storeId,
            processing_time: { not: null },
          },
          _avg: { processing_time: true },
        }),
      ]);

      return {
        totalSessions: totalSessions.length,
        totalMessages,
        totalOrders,
        averageResponseTime: avgResponseTime._avg.processing_time || 0,
      };
    } catch (error) {
      console.error('[AIChatService] Error getting chat stats:', error);
      throw new Error('Failed to get chat statistics');
    }
  }
} 