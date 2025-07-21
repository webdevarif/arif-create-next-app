import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const storeId = searchParams.get('store_id');
  const storeUrl = searchParams.get('store_url');
  const theme = searchParams.get('theme') || 'light';
  const position = searchParams.get('position') || 'bottom-right';
  const language = searchParams.get('lang') || 'en';

  if (!storeId || !storeUrl) {
    return new NextResponse('Missing required parameters: store_id and store_url', { status: 400 });
  }

  const widgetScript = `
(function() {
  'use strict';
  
  // Configuration
  const config = {
    storeId: '${storeId}',
    storeUrl: '${storeUrl}',
    theme: '${theme}',
    position: '${position}',
    language: '${language}',
    apiBase: '${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}',
    widgetId: 'fast-courier-chat-widget-' + Date.now()
  };

  // Create widget container
  const widgetContainer = document.createElement('div');
  widgetContainer.id = config.widgetId;
  widgetContainer.style.cssText = \`
    position: fixed;
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.4;
    box-sizing: border-box;
    ${position === 'bottom-right' ? 'bottom: 20px; right: 20px;' : ''}
    ${position === 'bottom-left' ? 'bottom: 20px; left: 20px;' : ''}
    ${position === 'top-right' ? 'top: 20px; right: 20px;' : ''}
    ${position === 'top-left' ? 'top: 20px; left: 20px;' : ''}
  \`;

  // Create chat button
  const chatButton = document.createElement('div');
  chatButton.style.cssText = \`
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: ${theme === 'dark' ? '#1f2937' : '#3b82f6'};
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transition: all 0.3s ease;
    font-size: 24px;
  \`;
  chatButton.innerHTML = '💬';
  chatButton.title = '${language === 'bn' ? 'চ্যাট করুন' : 'Chat with us'}';

  // Create chat window
  const chatWindow = document.createElement('div');
  chatWindow.style.cssText = \`
    position: absolute;
    bottom: 80px;
    right: 0;
    width: 350px;
    height: 500px;
    background: ${theme === 'dark' ? '#1f2937' : 'white'};
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    display: none;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'};
  \`;

  // Create header
  const header = document.createElement('div');
  header.style.cssText = \`
    padding: 16px;
    background: ${theme === 'dark' ? '#111827' : '#f8fafc'};
    border-bottom: 1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'};
    display: flex;
    align-items: center;
    justify-content: space-between;
  \`;
  
  const headerTitle = document.createElement('div');
  headerTitle.style.cssText = \`
    font-weight: 600;
    color: ${theme === 'dark' ? 'white' : '#1f2937'};
  \`;
  headerTitle.textContent = '${language === 'bn' ? 'আমাদের সাথে চ্যাট করুন' : 'Chat with us'}';
  
  const closeButton = document.createElement('button');
  closeButton.style.cssText = \`
    background: none;
    border: none;
    color: ${theme === 'dark' ? '#9ca3af' : '#6b7280'};
    cursor: pointer;
    font-size: 18px;
    padding: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
  \`;
  closeButton.innerHTML = '×';
  closeButton.title = '${language === 'bn' ? 'বন্ধ করুন' : 'Close'}';

  header.appendChild(headerTitle);
  header.appendChild(closeButton);

  // Create messages container
  const messagesContainer = document.createElement('div');
  messagesContainer.style.cssText = \`
    flex: 1;
    padding: 16px;
    overflow-y: auto;
    background: ${theme === 'dark' ? '#1f2937' : 'white'};
  \`;

  // Create input container
  const inputContainer = document.createElement('div');
  inputContainer.style.cssText = \`
    padding: 16px;
    border-top: 1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'};
    background: ${theme === 'dark' ? '#1f2937' : 'white'};
    display: flex;
    gap: 8px;
  \`;

  const messageInput = document.createElement('input');
  messageInput.type = 'text';
  messageInput.placeholder = '${language === 'bn' ? 'আপনার বার্তা লিখুন...' : 'Type your message...'}';
  messageInput.style.cssText = \`
    flex: 1;
    padding: 8px 12px;
    border: 1px solid ${theme === 'dark' ? '#374151' : '#d1d5db'};
    border-radius: 6px;
    background: ${theme === 'dark' ? '#374151' : 'white'};
    color: ${theme === 'dark' ? 'white' : '#1f2937'};
    font-size: 14px;
    outline: none;
  \`;

  const sendButton = document.createElement('button');
  sendButton.style.cssText = \`
    padding: 8px 16px;
    background: ${theme === 'dark' ? '#3b82f6' : '#3b82f6'};
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: background 0.2s ease;
  \`;
  sendButton.textContent = '${language === 'bn' ? 'পাঠান' : 'Send'}';

  inputContainer.appendChild(messageInput);
  inputContainer.appendChild(sendButton);

  // Assemble chat window
  chatWindow.appendChild(header);
  chatWindow.appendChild(messagesContainer);
  chatWindow.appendChild(inputContainer);

  // Add elements to container
  widgetContainer.appendChild(chatButton);
  widgetContainer.appendChild(chatWindow);

  // Add to page
  document.body.appendChild(widgetContainer);

  // State management
  let isOpen = false;
  let sessionId = null;
  let messages = [];

  // Get client IP
  async function getClientIP() {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      console.error('Error getting client IP:', error);
      return null;
    }
  }

  // Generate guest ID from IP
  function generateGuestId(ip) {
    if (!ip) return 'guest_' + Date.now();
    const hash = ip.split('.').reduce((acc, octet) => acc + parseInt(octet, 10), 0);
    return 'guest_' + hash + '_' + Date.now();
  }

  // Add message to chat
  function addMessage(content, role = 'user', timestamp = new Date()) {
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = \`
      margin-bottom: 12px;
      display: flex;
      flex-direction: column;
      align-items: \${role === 'user' ? 'flex-end' : 'flex-start'};
    \`;

    const messageBubble = document.createElement('div');
    messageBubble.style.cssText = \`
      max-width: 80%;
      padding: 8px 12px;
      border-radius: 12px;
      background: \${role === 'user' ? (theme === 'dark' ? '#3b82f6' : '#3b82f6') : (theme === 'dark' ? '#374151' : '#f3f4f6')};
      color: \${role === 'user' ? 'white' : (theme === 'dark' ? 'white' : '#1f2937')};
      font-size: 14px;
      word-wrap: break-word;
    \`;
    messageBubble.textContent = content;

    const timeDiv = document.createElement('div');
    timeDiv.style.cssText = \`
      font-size: 11px;
      color: \${theme === 'dark' ? '#9ca3af' : '#6b7280'};
      margin-top: 4px;
    \`;
    timeDiv.textContent = timestamp.toLocaleTimeString();

    messageDiv.appendChild(messageBubble);
    messageDiv.appendChild(timeDiv);
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    messages.push({ content, role, timestamp });
  }

  // Send message to API
  async function sendMessageToAPI(message) {
    try {
      const clientIP = await getClientIP();
      const guestId = generateGuestId(clientIP);

      const response = await fetch(\`\${config.apiBase}/api/stores/\${config.storeId}/ai/chat\`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': 'your-api-key-here', // This should be configured per store
        },
        body: JSON.stringify({
          message,
          sessionId,
          guestId,
          action: 'chat'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();
      
      if (data.success) {
        sessionId = data.data.session.session_id;
        
        // Add AI response
        if (data.data.response) {
          addMessage(data.data.response, 'assistant');
        }

        // Handle order creation if needed
        if (data.data.shouldCreateOrder && data.data.orderData) {
          addMessage('${language === 'bn' ? 'আমি আপনার জন্য একটি অর্ডার তৈরি করতে সাহায্য করতে পারি।' : 'I can help you create an order.'}', 'assistant');
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      addMessage('${language === 'bn' ? 'দুঃখিত, একটি ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।' : 'Sorry, an error occurred. Please try again.'}', 'assistant');
    }
  }

  // Event listeners
  chatButton.addEventListener('click', () => {
    isOpen = !isOpen;
    chatWindow.style.display = isOpen ? 'flex' : 'none';
    
    if (isOpen && messages.length === 0) {
      // Add welcome message
      addMessage('${language === 'bn' ? 'হ্যালো! আমি আপনার AI সহকারী। আমি আপনাকে আমাদের পণ্য এবং পরিষেবা সম্পর্কে প্রশ্নে সাহায্য করতে পারি, বা আপনার অর্ডার স্থাপনে সাহায্য করতে পারি।' : 'Hello! I\'m your AI assistant. I can help you with questions about our products and services, or help you place an order.'}', 'assistant');
    }
  });

  closeButton.addEventListener('click', () => {
    isOpen = false;
    chatWindow.style.display = 'none';
  });

  sendButton.addEventListener('click', () => {
    const message = messageInput.value.trim();
    if (message) {
      addMessage(message, 'user');
      messageInput.value = '';
      sendMessageToAPI(message);
    }
  });

  messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendButton.click();
    }
  });

  // Hover effects
  chatButton.addEventListener('mouseenter', () => {
    chatButton.style.transform = 'scale(1.1)';
  });

  chatButton.addEventListener('mouseleave', () => {
    chatButton.style.transform = 'scale(1)';
  });

  sendButton.addEventListener('mouseenter', () => {
    sendButton.style.background = theme === 'dark' ? '#2563eb' : '#2563eb';
  });

  sendButton.addEventListener('mouseleave', () => {
    sendButton.style.background = theme === 'dark' ? '#3b82f6' : '#3b82f6';
  });

  // Auto-close on outside click
  document.addEventListener('click', (e) => {
    if (isOpen && !widgetContainer.contains(e.target)) {
      isOpen = false;
      chatWindow.style.display = 'none';
    }
  });

  console.log('Fast Courier Chat Widget loaded for store:', config.storeId);
})();
`;

  return new NextResponse(widgetScript, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'no-cache',
    },
  });
} 