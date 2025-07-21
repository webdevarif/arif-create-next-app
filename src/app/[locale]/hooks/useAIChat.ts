import { useEffect, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { 
  getOrCreateChatSession, 
  sendChatMessage, 
  createOrderFromChat,
  deleteChatSession,
  setOrderData,
  setShouldCreateOrder,
  setError,
  clearChat
} from '@/store/aiChatSlice';
import useSWR from 'swr';
import { API_ROUTES } from '@/app/[locale]/lib/routes';
import { v4 as uuidv4 } from 'uuid';

const fetcher = async (url: string) => {
  console.log('[useAIChat] Fetching from:', url);
  const response = await fetch(url);
  if (!response.ok) {
    const errorData = await response.json();
    console.error('[useAIChat] SWR error:', errorData);
    throw new Error(errorData.message || 'Failed to fetch chat session');
  }
  const data = await response.json();
  console.log('[useAIChat] SWR data received:', data);
  
  // Handle different response structures
  if (data.success && data.data && data.data.session) {
    return data.data.session;
  } else if (data.session) {
    return data.session;
  } else if (data.data) {
    return data.data;
  }
  
  return data;
};

// Helper function to get client IP (for client-side)
const getClientIP = async (): Promise<string | undefined> => {
  try {
    // Use a public IP service to get the client's IP
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.error('[useAIChat] Error getting client IP:', error);
    return undefined;
  }
};

export const useAIChat = (
  storeId: number,
  sessionId?: string,
  userId?: number,
  guestId?: string,
  phone?: string
) => {
  const dispatch = useDispatch<AppDispatch>();
  const aiChatState = useSelector((state: RootState) => state.aiChat);
  const syncRef = useRef(false);
  const guestIdRef = useRef(guestId || uuidv4());
  const clientIPRef = useRef<string | undefined>(undefined);
  const sessionIdRef = useRef<string | undefined>(sessionId);

  // Get client IP on mount
  useEffect(() => {
    if (!clientIPRef.current) {
      getClientIP().then(ip => {
        clientIPRef.current = ip;
      });
    }
  }, []);

  // Update session ID ref when sessionId prop changes
  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  // Update session ID ref when we get a session from Redux
  useEffect(() => {
    if (aiChatState.currentSession?.session_id) {
      sessionIdRef.current = aiChatState.currentSession.session_id;
    }
  }, [aiChatState.currentSession?.session_id]);

  // Build the SWR key
  const params = new URLSearchParams();
  if (sessionIdRef.current) params.append('sessionId', sessionIdRef.current);
  if (userId) params.append('userId', userId.toString());
  if (guestIdRef.current) params.append('guestId', guestIdRef.current);
  if (phone) params.append('phone', phone);
  
  const swrKey = `${API_ROUTES.AI.CHAT(storeId)}?${params.toString()}`;

  // SWR configuration
  const { data: swrData, error: swrError, mutate } = useSWR(
    swrKey,
    fetcher,
    {
      refreshInterval: 0, // No auto-refresh for chat
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      onError: (error) => {
        console.error('[useAIChat] SWR error:', error);
        dispatch(setError(error.message));
      },
    }
  );

  // Sync SWR data with Redux when SWR data changes
  useEffect(() => {
    if (swrData && !aiChatState.loading && !syncRef.current) {
      console.log('[useAIChat] Syncing SWR data with Redux');
      syncRef.current = true;
      dispatch(getOrCreateChatSession.fulfilled(swrData, 'swr-sync', {
        storeId,
        sessionId: sessionIdRef.current,
        userId,
        guestId: guestIdRef.current,
        phone,
      }));
    }
  }, [swrData, dispatch, storeId, userId, phone]);

  // Reset sync flag when data changes
  useEffect(() => {
    syncRef.current = false;
  }, [swrData]);

  // Initial session fetch if not already loaded
  useEffect(() => {
    if (!aiChatState.currentSession && !aiChatState.loading && !swrData) {
      console.log('[useAIChat] Initial session fetch');
      dispatch(getOrCreateChatSession({ 
        storeId, 
        sessionId: sessionIdRef.current, 
        userId, 
        guestId: guestIdRef.current, 
        phone 
      }));
    }
  }, [dispatch, storeId]); // Only depend on dispatch and storeId to prevent loops

  // Get or create session
  const getSession = useCallback(async () => {
    try {
      console.log('[useAIChat] Getting or creating session');
      await dispatch(getOrCreateChatSession({ 
        storeId, 
        sessionId: sessionIdRef.current, 
        userId, 
        guestId: guestIdRef.current, 
        phone 
      })).unwrap();
      await mutate(); // Also refresh SWR cache
    } catch (error) {
      console.error('[useAIChat] Get session error:', error);
    }
  }, [dispatch, storeId, userId, phone, mutate]);

  // Send message
  const sendMessage = useCallback(async (message: string) => {
    try {
      console.log('[useAIChat] Sending message:', message);
      const currentSessionId = sessionIdRef.current || aiChatState.currentSession?.session_id;
      
      if (!currentSessionId) {
        throw new Error('No active chat session');
      }

      const result = await dispatch(sendChatMessage({
        storeId,
        message,
        sessionId: currentSessionId,
        userId,
        guestId: guestIdRef.current,
        phone,
      })).unwrap();

      await mutate(); // Refresh SWR cache
      return result;
    } catch (error) {
      console.error('[useAIChat] Send message error:', error);
      throw error;
    }
  }, [dispatch, storeId, userId, phone, mutate, aiChatState.currentSession?.session_id]);

  // Create order from chat
  const createOrder = useCallback(async (orderData: any) => {
    try {
      console.log('[useAIChat] Creating order from chat:', orderData);
      const currentSessionId = sessionIdRef.current || aiChatState.currentSession?.session_id;
      
      if (!currentSessionId) {
        throw new Error('No active chat session');
      }

      const result = await dispatch(createOrderFromChat({
        storeId,
        orderData,
        sessionId: currentSessionId,
        userId,
        guestId: guestIdRef.current,
      })).unwrap();

      await mutate(); // Refresh SWR cache
      return result;
    } catch (error) {
      console.error('[useAIChat] Create order error:', error);
      throw error;
    }
  }, [dispatch, storeId, userId, mutate, aiChatState.currentSession?.session_id]);

  // Delete session
  const deleteSession = useCallback(async () => {
    try {
      console.log('[useAIChat] Deleting session');
      const currentSessionId = sessionIdRef.current || aiChatState.currentSession?.session_id;
      
      if (!currentSessionId) {
        throw new Error('No active chat session');
      }

      await dispatch(deleteChatSession({
        storeId,
        sessionId: currentSessionId,
      })).unwrap();

      await mutate(); // Refresh SWR cache
    } catch (error) {
      console.error('[useAIChat] Delete session error:', error);
      throw error;
    }
  }, [dispatch, storeId, mutate, aiChatState.currentSession?.session_id]);

  // Clear chat state
  const clearChatState = useCallback(() => {
    dispatch(clearChat());
  }, [dispatch]);

  // Set order data
  const setOrderDataState = useCallback((orderData: any) => {
    dispatch(setOrderData(orderData));
  }, [dispatch]);

  // Set should create order flag
  const setShouldCreateOrderState = useCallback((shouldCreate: boolean) => {
    dispatch(setShouldCreateOrder(shouldCreate));
  }, [dispatch]);

  // Clear error
  const clearError = useCallback(() => {
    dispatch(setError(null));
  }, [dispatch]);

  return {
    // Data
    session: aiChatState.currentSession,
    messages: aiChatState.currentSession?.messages || [],
    
    // State
    loading: aiChatState.loading,
    error: aiChatState.error || swrError?.message,
    sendingMessage: aiChatState.sendingMessage,
    creatingOrder: aiChatState.creatingOrder,
    orderData: aiChatState.orderData,
    shouldCreateOrder: aiChatState.shouldCreateOrder,
    
    // Actions
    getSession,
    sendMessage,
    createOrder,
    deleteSession,
    clearChatState,
    setOrderDataState,
    setShouldCreateOrderState,
    clearError,
    mutate,
    
    // Raw state for debugging
    aiChatState,
  };
}; 