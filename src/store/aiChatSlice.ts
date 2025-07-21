import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { API_ROUTES } from '@/app/[locale]/lib/routes';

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
  created_at: Date | string;
  updated_at: Date | string;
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

export interface AIChatState {
  currentSession: ChatSession | null;
  loading: boolean;
  error: string | null;
  sendingMessage: boolean;
  creatingOrder: boolean;
  orderData: OrderFormData | null;
  shouldCreateOrder: boolean;
}

const initialState: AIChatState = {
  currentSession: null,
  loading: false,
  error: null,
  sendingMessage: false,
  creatingOrder: false,
  orderData: null,
  shouldCreateOrder: false,
};

// Async thunk to get or create chat session
export const getOrCreateChatSession = createAsyncThunk(
  'aiChat/getOrCreateSession',
  async ({ 
    storeId, 
    sessionId, 
    userId, 
    guestId, 
    phone 
  }: {
    storeId: number;
    sessionId?: string;
    userId?: number;
    guestId?: string;
    phone?: string;
  }, { rejectWithValue }) => {
    try {
      console.log('[aiChatSlice] Getting or creating chat session for store:', storeId);
      
      const params = new URLSearchParams();
      if (sessionId) params.append('sessionId', sessionId);
      if (userId) params.append('userId', userId.toString());
      if (guestId) params.append('guestId', guestId);
      if (phone) params.append('phone', phone);

      const response = await fetch(`${API_ROUTES.AI.CHAT(storeId)}?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[aiChatSlice] API error:', errorData);
        throw new Error(errorData.message || 'Failed to get chat session');
      }

      const data = await response.json();
      console.log('[aiChatSlice] Chat session retrieved successfully:', data);
      
      return data.data.session;
    } catch (error) {
      console.error('[aiChatSlice] Error getting chat session:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to get chat session');
    }
  }
);

// Async thunk to send chat message
export const sendChatMessage = createAsyncThunk(
  'aiChat/sendMessage',
  async ({ 
    storeId, 
    message, 
    sessionId, 
    userId, 
    guestId, 
    phone 
  }: {
    storeId: number;
    message: string;
    sessionId: string;
    userId?: number;
    guestId?: string;
    phone?: string;
  }, { rejectWithValue }) => {
    try {
      console.log('[aiChatSlice] Sending chat message:', message);
      
      const response = await fetch(API_ROUTES.AI.CHAT(storeId), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          sessionId,
          userId,
          guestId,
          phone,
          action: 'chat',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[aiChatSlice] Send message API error:', errorData);
        throw new Error(errorData.message || 'Failed to send message');
      }

      const data = await response.json();
      console.log('[aiChatSlice] Message sent successfully:', data);
      
      return data.data;
    } catch (error) {
      console.error('[aiChatSlice] Error sending message:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to send message');
    }
  }
);

// Async thunk to create order from chat
export const createOrderFromChat = createAsyncThunk(
  'aiChat/createOrder',
  async ({ 
    storeId, 
    orderData, 
    sessionId, 
    userId, 
    guestId 
  }: {
    storeId: number;
    orderData: OrderFormData;
    sessionId: string;
    userId?: number;
    guestId?: string;
  }, { rejectWithValue }) => {
    try {
      console.log('[aiChatSlice] Creating order from chat:', orderData);
      
      const response = await fetch(API_ROUTES.AI.CHAT(storeId), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          userId,
          guestId,
          action: 'create_order',
          orderData,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[aiChatSlice] Create order API error:', errorData);
        throw new Error(errorData.message || 'Failed to create order');
      }

      const data = await response.json();
      console.log('[aiChatSlice] Order created successfully:', data);
      
      return data.data;
    } catch (error) {
      console.error('[aiChatSlice] Error creating order:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create order');
    }
  }
);

// Async thunk to delete chat session
export const deleteChatSession = createAsyncThunk(
  'aiChat/deleteSession',
  async ({ 
    storeId, 
    sessionId 
  }: {
    storeId: number;
    sessionId: string;
  }, { rejectWithValue }) => {
    try {
      console.log('[aiChatSlice] Deleting chat session:', sessionId);
      
      const response = await fetch(`${API_ROUTES.AI.CHAT(storeId)}?sessionId=${sessionId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[aiChatSlice] Delete session API error:', errorData);
        throw new Error(errorData.message || 'Failed to delete session');
      }

      const data = await response.json();
      console.log('[aiChatSlice] Session deleted successfully:', data);
      
      return data.data;
    } catch (error) {
      console.error('[aiChatSlice] Error deleting session:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete session');
    }
  }
);

const aiChatSlice = createSlice({
  name: 'aiChat',
  initialState,
  reducers: {
    clearChat: (state) => {
      state.currentSession = null;
      state.error = null;
      state.orderData = null;
      state.shouldCreateOrder = false;
    },
    setOrderData: (state, action: PayloadAction<OrderFormData | null>) => {
      state.orderData = action.payload;
    },
    setShouldCreateOrder: (state, action: PayloadAction<boolean>) => {
      state.shouldCreateOrder = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get or create session
      .addCase(getOrCreateChatSession.pending, (state) => {
        console.log('[aiChatSlice] getOrCreateChatSession.pending');
        state.loading = true;
        state.error = null;
      })
      .addCase(getOrCreateChatSession.fulfilled, (state, action) => {
        console.log('[aiChatSlice] getOrCreateChatSession.fulfilled, payload:', action.payload);
        state.loading = false;
        state.error = null;
        state.currentSession = action.payload;
      })
      .addCase(getOrCreateChatSession.rejected, (state, action) => {
        console.log('[aiChatSlice] getOrCreateChatSession.rejected, error:', action.payload);
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Send message
      .addCase(sendChatMessage.pending, (state) => {
        console.log('[aiChatSlice] sendChatMessage.pending');
        state.sendingMessage = true;
        state.error = null;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        console.log('[aiChatSlice] sendChatMessage.fulfilled, payload:', action.payload);
        state.sendingMessage = false;
        state.error = null;
        state.currentSession = action.payload.session;
        state.shouldCreateOrder = action.payload.shouldCreateOrder;
        state.orderData = action.payload.orderData;
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        console.log('[aiChatSlice] sendChatMessage.rejected, error:', action.payload);
        state.sendingMessage = false;
        state.error = action.payload as string;
      })
      
      // Create order
      .addCase(createOrderFromChat.pending, (state) => {
        console.log('[aiChatSlice] createOrderFromChat.pending');
        state.creatingOrder = true;
        state.error = null;
      })
      .addCase(createOrderFromChat.fulfilled, (state, action) => {
        console.log('[aiChatSlice] createOrderFromChat.fulfilled, payload:', action.payload);
        state.creatingOrder = false;
        state.error = null;
        state.orderData = null;
        state.shouldCreateOrder = false;
      })
      .addCase(createOrderFromChat.rejected, (state, action) => {
        console.log('[aiChatSlice] createOrderFromChat.rejected, error:', action.payload);
        state.creatingOrder = false;
        state.error = action.payload as string;
      })
      
      // Delete session
      .addCase(deleteChatSession.pending, (state) => {
        console.log('[aiChatSlice] deleteChatSession.pending');
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteChatSession.fulfilled, (state) => {
        console.log('[aiChatSlice] deleteChatSession.fulfilled');
        state.loading = false;
        state.error = null;
        state.currentSession = null;
        state.orderData = null;
        state.shouldCreateOrder = false;
      })
      .addCase(deleteChatSession.rejected, (state, action) => {
        console.log('[aiChatSlice] deleteChatSession.rejected, error:', action.payload);
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearChat, 
  setOrderData, 
  setShouldCreateOrder, 
  setError 
} = aiChatSlice.actions;

export default aiChatSlice.reducer; 