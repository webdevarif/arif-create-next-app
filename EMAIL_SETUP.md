# Email Verification Setup Guide

## Problem
You're not receiving verification emails after registration because the email service is not properly configured.

## Solution
You need to configure SMTP settings in your environment variables.

## Required Environment Variables

Add these to your `.env.local` file:

```env
# SMTP Configuration for Email Verification
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_SENDER_NAME=Your App Name

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
```

## Gmail Setup Instructions

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate an App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Use this password in `SMTP_PASSWORD`

## Alternative Email Providers

### Brevo (formerly Sendinblue)
```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_EMAIL=your-email@yourdomain.com
SMTP_PASSWORD=your-brevo-api-key
```

### SendGrid
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_EMAIL=your-email@yourdomain.com
SMTP_PASSWORD=your-sendgrid-api-key
```

### Outlook/Hotmail
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_EMAIL=your-email@outlook.com
SMTP_PASSWORD=your-password
```

## Testing

After setting up the environment variables:

1. Restart your development server
2. Try registering a new account
3. Check your email inbox (and spam folder)
4. Click the verification link in the email

## Troubleshooting

- **Check console logs** for email sending errors
- **Verify environment variables** are loaded correctly
- **Check spam folder** for verification emails
- **Ensure SMTP credentials** are correct
- **Test with a different email provider** if issues persist

## Security Notes

- Never commit `.env.local` to version control
- Use app passwords instead of regular passwords
- Consider using a dedicated email service for production 