const nodemailer = require('nodemailer');
require('dotenv').config();

let transporter = null;

const initTransporter = () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT, 10) || 587,
        secure: process.env.SMTP_PORT === '465',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      console.log('[Email Service] Configured with SMTP transport.');
    } catch (err) {
      console.warn('[Email Service Warning] Failed to initialize SMTP:', err.message);
    }
  } else {
    console.log('[Email Service] No active SMTP/Brevo credentials provided. Simulation mode enabled.');
  }
};

initTransporter();

/**
 * Send an email using SMTP or simulated logger
 */
const sendEmail = async ({ to, subject, html, text }) => {
  const fromAddress = `"${process.env.EMAIL_FROM_NAME || 'Apartment Management'}" <${process.env.EMAIL_FROM || 'notifications@greenwoodapartments.com'}>`;

  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to,
        subject,
        text: text || html.replace(/<[^>]*>?/gm, ''),
        html
      });
      console.log(`[Email Sent] Message ID: ${info.messageId} to ${to}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error(`[Email Failed] Error sending to ${to}:`, error.message);
      // Fallback to simulation log
    }
  }

  // Simulated email delivery (for college project demonstration / local testing)
  console.log('\n================== [SIMULATED EMAIL NOTIFICATION] ==================');
  console.log(`To: ${to}`);
  console.log(`From: ${fromAddress}`);
  console.log(`Subject: ${subject}`);
  console.log(`Body:\n${text || html.replace(/<[^>]*>?/gm, '').trim()}`);
  console.log('====================================================================\n');

  return { success: true, simulated: true };
};

module.exports = {
  sendEmail
};
