# Universal AI Chat Widget

## Overview

The Universal AI Chat Widget is a powerful, embeddable chat solution that can be added to any website with a single line of code. It provides AI-powered customer support with conversation memory and order creation capabilities.

## Features

### 🎯 **Universal Embedding**
- Works on any website, any domain
- Single line of code installation
- No server-side dependencies required
- Automatic positioning (bottom-right by default)

### 🤖 **AI-Powered Conversations**
- Intelligent responses based on conversation context
- Memory across sessions using IP-based guest detection
- Order creation assistance
- Multi-language support (English & Bengali)

### 🎨 **Customizable Design**
- Light and dark themes
- 4 positioning options (bottom-right, bottom-left, top-right, top-left)
- Responsive design
- Professional UI with smooth animations

### 🔒 **Secure & Reliable**
- IP-based guest identification
- Session management
- API key authentication
- CORS-compliant

## Installation

### Step 1: Get Your Widget Code

1. Go to your store dashboard
2. Navigate to **AI Chat** → **Widget Configuration**
3. Configure your preferences:
   - **Theme**: Light or Dark
   - **Position**: Bottom Right, Bottom Left, Top Right, or Top Left
   - **Language**: English or Bengali
4. Copy the generated embed code

### Step 2: Add to Your Website

Paste the embed code just before the closing `</body>` tag in your website's HTML:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Your Website</title>
</head>
<body>
    <!-- Your website content -->
    
    <!-- Chat Widget -->
    <script src="https://your-domain.com/api/chat-widget?store_id=123&store_url=your-store.com&theme=light&position=bottom-right&lang=en" async></script>
</body>
</html>
```

## Configuration Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `store_id` | number | required | Your store ID |
| `store_url` | string | required | Your store's website URL |
| `theme` | string | `light` | `light` or `dark` |
| `position` | string | `bottom-right` | `bottom-right`, `bottom-left`, `top-right`, `top-left` |
| `lang` | string | `en` | `en` (English) or `bn` (Bengali) |

## How It Works

### 1. **Guest Detection**
- Automatically detects visitors using their IP address
- Creates unique guest IDs for conversation tracking
- Maintains conversation history across sessions

### 2. **Conversation Flow**
- Visitors click the chat button (💬) in the bottom-right corner
- Chat window opens with a welcome message
- AI responds intelligently to user queries
- Conversations are saved and can be continued later

### 3. **Order Creation**
- AI can detect when users want to place orders
- Collects necessary information (name, phone, address, items)
- Integrates with your existing order system
- Provides order confirmation and tracking

## API Integration

The widget communicates with your Fast Courier backend through secure API endpoints:

- **Chat API**: `/api/stores/{store_id}/ai/chat`
- **Widget Script**: `/api/chat-widget`

### Authentication

The widget uses API key authentication. Make sure your store's API key is configured in the widget script.

## Customization

### Themes

**Light Theme:**
- Clean, professional appearance
- Blue accent colors
- Suitable for most websites

**Dark Theme:**
- Modern, sleek design
- Dark backgrounds with light text
- Perfect for dark-themed websites

### Positions

- **Bottom Right** (default): Most common, doesn't interfere with content
- **Bottom Left**: Alternative for right-heavy layouts
- **Top Right**: For websites with bottom navigation
- **Top Left**: For websites with bottom-right elements

### Languages

- **English**: Default language for international users
- **Bengali**: For Bangladeshi market and Bengali-speaking users

## Testing

### Test Widget Feature

Use the "Test Widget" button in the dashboard to:
1. Generate a test HTML page
2. See how the widget looks and functions
3. Test the conversation flow
4. Verify all features work correctly

### Demo Page

Visit `/demo/chat-widget` to see a live demonstration of the widget in action.

## Troubleshooting

### Common Issues

1. **Widget not appearing**
   - Check if the script tag is placed before `</body>`
   - Verify the store_id and store_url parameters
   - Check browser console for errors

2. **Chat not working**
   - Ensure your store's API key is valid
   - Check if the AI chat feature is enabled
   - Verify network connectivity

3. **Styling conflicts**
   - The widget uses high z-index (999999) to avoid conflicts
   - If issues persist, check for CSS conflicts

### Support

For technical support:
1. Check the browser console for error messages
2. Verify your store configuration
3. Contact support with error details

## Security Considerations

- The widget only communicates with your Fast Courier backend
- No third-party scripts are loaded
- Guest data is stored securely in your database
- API keys are transmitted securely

## Performance

- Lightweight: ~15KB gzipped
- Loads asynchronously (doesn't block page rendering)
- Minimal impact on page load times
- Efficient memory usage

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Future Enhancements

- File upload support
- Voice messages
- Video chat integration
- Advanced AI models
- Custom branding options
- Analytics dashboard
- Multi-store management

---

For more information, visit your store dashboard or contact support. 