import nodemailer from 'nodemailer';

// Create reusable transporter object using SMTP transport
const createTransporter = () => {
  const email = process.env.SMTP_EMAIL;
  const password = process.env.SMTP_PASSWORD;

  if (!email || !password) {
    console.warn('[MAILER] SMTP_EMAIL or SMTP_PASSWORD not configured');
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: email,
      pass: password, // This should be an App Password, not your regular password
    },
  });
};

export async function sendEmail({
  to,
  subject,
  htmlContent,
  textContent,
  sender,
  replyTo,
  cc,
  bcc,
  headers,
  params,
}: {
  to: { email: string; name?: string }[];
  subject: string;
  htmlContent: string;
  textContent?: string;
  sender?: { email: string; name?: string };
  replyTo?: { email: string; name?: string };
  cc?: { email: string; name?: string }[];
  bcc?: { email: string; name?: string }[];
  headers?: Record<string, string>;
  params?: Record<string, any>;
}) {
  const transporter = createTransporter();
  
  if (!transporter) {
    return { success: false, error: 'Email service not configured' };
  }

  try {
    const fromEmail = sender?.email || process.env.SMTP_EMAIL || 'no-reply@yourdomain.com';
    const fromName = sender?.name || process.env.SMTP_SENDER_NAME || 'Your App Name';

    const mailOptions = {
      from: `"${fromName}" <${fromEmail}>`,
      to: to.map(recipient => recipient.name ? `"${recipient.name}" <${recipient.email}>` : recipient.email).join(', '),
      subject,
      html: htmlContent,
      text: textContent,
      replyTo: replyTo?.email,
      cc: cc?.map(recipient => recipient.name ? `"${recipient.name}" <${recipient.email}>` : recipient.email).join(', '),
      bcc: bcc?.map(recipient => recipient.name ? `"${recipient.name}" <${recipient.email}>` : recipient.email).join(', '),
      headers,
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('[MAILER] Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('[MAILER] Error sending email:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to send email' 
    };
  }
}

export async function sendVerificationEmail({ to, name, link }: { to: string; name?: string; link: string }) {
  const subject = 'Verify your email address';
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #333; text-align: center;">Email Verification</h2>
      <p>Hello${name ? ` ${name}` : ''},</p>
      <p>Thank you for registering with us. Please verify your email address by clicking the button below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${link}" 
           style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Verify Email Address
        </a>
      </div>
      <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #666;">${link}</p>
      <p>This link will expire in 24 hours.</p>
      <p>If you did not create an account, you can safely ignore this email.</p>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
      <p style="color: #666; font-size: 12px; text-align: center;">
        This is an automated email. Please do not reply to this message.
      </p>
    </div>
  `;
  
  const textContent = `
    Hello${name ? ` ${name}` : ''},
    
    Thank you for registering with us. Please verify your email address by visiting this link:
    
    ${link}
    
    This link will expire in 24 hours.
    
    If you did not create an account, you can safely ignore this email.
  `;

  return sendEmail({
    to: [{ email: to, name: name || to }],
    subject,
    htmlContent,
    textContent,
  });
} 