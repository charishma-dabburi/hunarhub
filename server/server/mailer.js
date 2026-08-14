const nodemailer = require('nodemailer');

let transporter = null;
let loggedMissingConfig = false;

const isConfigured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  if (!isConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
  }
  return transporter;
};

/**
 * Sends an email. Never throws - a missing SMTP config or a delivery
 * failure is logged and swallowed so it can never break the calling
 * request (registration, checkout, password reset, etc. all still
 * succeed even if email delivery isn't set up or is temporarily down).
 */
const sendEmail = async ({ to, subject, html }) => {
  const t = getTransporter();
  if (!t) {
    if (!loggedMissingConfig) {
      console.warn('[mailer] SMTP not configured (SMTP_HOST/SMTP_USER/SMTP_PASS missing in .env) - emails will be logged, not sent.');
      loggedMissingConfig = true;
    }
    console.log(`[mailer] (not sent - no SMTP config) To: ${to} | Subject: ${subject}`);
    return { sent: false, reason: 'not_configured' };
  }
  try {
    await t.sendMail({ from: process.env.EMAIL_FROM || 'HunarHub <no-reply@hunarhub.com>', to, subject, html });
    return { sent: true };
  } catch (error) {
    console.error('[mailer] Failed to send email:', error.message);
    return { sent: false, reason: error.message };
  }
};

const wrapTemplate = (title, bodyHtml) => `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
    <div style="background: linear-gradient(135deg, #7C3AED, #06B6D4); padding: 24px; border-radius: 12px 12px 0 0;">
      <h1 style="color: #fff; margin: 0; font-size: 20px;">HunarHub</h1>
    </div>
    <div style="border: 1px solid #e5e7eb; border-top: none; padding: 28px; border-radius: 0 0 12px 12px;">
      <h2 style="font-size: 18px; margin-top: 0;">${title}</h2>
      ${bodyHtml}
      <p style="margin-top: 28px; font-size: 12px; color: #6b7280;">— The HunarHub Team</p>
    </div>
  </div>
`;

const templates = {
  welcome: (fullName) => wrapTemplate(
    `Welcome to HunarHub, ${fullName}! 🎉`,
    `<p>We're thrilled to have you join our community of artisans and craft lovers. Explore handmade products from verified entrepreneurs across India, or start your own journey as a seller.</p>`
  ),
  entrepreneurApproved: (fullName) => wrapTemplate(
    `Your entrepreneur account is approved! ✅`,
    `<p>Hi ${fullName}, great news — your entrepreneur account has been reviewed and approved. You can now list products, appear in the entrepreneur directory, and start receiving orders.</p>`
  ),
  orderConfirmation: (fullName, order) => wrapTemplate(
    `Order Confirmed — #${String(order._id).slice(-8)}`,
    `<p>Hi ${fullName}, thanks for your order! Here's a quick summary:</p>
     <table style="width:100%; border-collapse: collapse; font-size: 14px; margin-top: 12px;">
       ${(order.orderItems || []).map((i) => `<tr><td style="padding:6px 0; border-bottom:1px solid #eee;">${i.name} × ${i.quantity}</td><td style="padding:6px 0; border-bottom:1px solid #eee; text-align:right;">₹${i.price}</td></tr>`).join('')}
     </table>
     <p style="margin-top: 16px; font-weight: bold;">Total: ₹${order.totalPrice}</p>`
  ),
  passwordReset: (fullName, resetUrl) => wrapTemplate(
    `Reset your password`,
    `<p>Hi ${fullName}, we received a request to reset your password. This link expires in 1 hour.</p>
     <p style="margin: 20px 0;"><a href="${resetUrl}" style="background: linear-gradient(135deg, #7C3AED, #06B6D4); color: #fff; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold; display: inline-block;">Reset Password</a></p>
     <p style="font-size: 12px; color: #6b7280;">If you didn't request this, you can safely ignore this email.</p>`
  ),
  contactFormReceipt: (fullName) => wrapTemplate(
    `We received your message`,
    `<p>Hi ${fullName}, thanks for reaching out to HunarHub. Our team will get back to you within 1-2 business days.</p>`
  )
};

module.exports = { sendEmail, templates, isConfigured };
