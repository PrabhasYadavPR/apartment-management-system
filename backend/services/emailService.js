const { sendEmail } = require('../config/email');

/**
 * Send registration confirmation email
 */
const sendRegistrationConfirmation = async ({ to, name, role, apartmentNumber }) => {
  const subject = `Welcome to Greenwood Apartments - Account Created (${role.toUpperCase()})`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #1e3a8a; margin-top: 0;">Welcome to Greenwood Apartments, ${name}!</h2>
      <p>Your account as an <strong>${role}</strong> has been successfully registered.</p>
      ${apartmentNumber ? `<p><strong>Assigned Unit:</strong> Apartment ${apartmentNumber}</p>` : ''}
      <p>You can now sign in to your resident portal to manage your apartment amenities, submit service requests, and review billing statements.</p>
      <div style="margin: 25px 0;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" 
           style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          Sign In to Portal
        </a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #64748b;">Greenwood Heights Society Management Committee. If you did not create this account, please contact security administration.</p>
    </div>
  `;
  return await sendEmail({ to, subject, html });
};

/**
 * Send password reset email with secure token link
 */
const sendPasswordResetEmail = async ({ to, name, resetToken }) => {
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}&email=${encodeURIComponent(to)}`;
  const subject = 'Password Reset Request - Greenwood Apartments Portal';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #1e3a8a; margin-top: 0;">Password Reset Request</h2>
      <p>Hello ${name || 'Resident'},</p>
      <p>We received a request to reset the password for your Greenwood Apartments portal account.</p>
      <p>Please click the button below to choose a new password. This link is valid for 1 hour.</p>
      <div style="margin: 25px 0;">
        <a href="${resetUrl}" 
           style="background-color: #0f172a; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          Reset Your Password
        </a>
      </div>
      <p style="font-size: 13px; color: #64748b;">Or copy and paste this link into your browser:<br/><a href="${resetUrl}">${resetUrl}</a></p>
      <p>If you did not request a password reset, you can safely ignore this email.</p>
    </div>
  `;
  return await sendEmail({ to, subject, html });
};

/**
 * Send complaint acknowledgement email
 */
const sendComplaintAcknowledgement = async ({ to, name, complaintNumber, category, title, apartmentNumber }) => {
  const subject = `Complaint Logged: ${complaintNumber} - ${category}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <div style="background-color: #f1f5f9; padding: 12px 16px; border-radius: 6px; margin-bottom: 16px;">
        <span style="font-size: 13px; font-weight: bold; color: #0284c7;">TICKET ACKNOWLEDGED</span>
      </div>
      <h2 style="color: #0f172a; margin-top: 0;">Maintenance Request #${complaintNumber}</h2>
      <p>Hello ${name},</p>
      <p>Your maintenance request has been acknowledged by the facility administration and queued for maintenance dispatch.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
        <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Complaint ID:</td><td><strong>${complaintNumber}</strong></td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Category:</td><td>${category}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Apartment:</td><td>${apartmentNumber}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Issue:</td><td>${title}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Status:</td><td><span style="color: #2563eb; font-weight: bold;">Acknowledged</span></td></tr>
      </table>
      <p>You can track updates and staff assignments on your dashboard.</p>
    </div>
  `;
  return await sendEmail({ to, subject, html });
};

/**
 * Send complaint resolution / completion email
 */
const sendComplaintCompletion = async ({ to, name, complaintNumber, title, resolutionDetails, resolvedAt }) => {
  const subject = `Resolved: Complaint #${complaintNumber} Completed`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <div style="background-color: #ecfdf5; padding: 12px 16px; border-radius: 6px; margin-bottom: 16px;">
        <span style="font-size: 13px; font-weight: bold; color: #059669;">WORK COMPLETED</span>
      </div>
      <h2 style="color: #0f172a; margin-top: 0;">Ticket Resolved: #${complaintNumber}</h2>
      <p>Hello ${name},</p>
      <p>Your maintenance ticket for "<strong>${title}</strong>" has been marked as <strong>Resolved</strong>.</p>
      ${resolutionDetails ? `<div style="background-color: #f8fafc; padding: 12px; border-left: 4px solid #10b981; margin: 15px 0;"><strong>Resolution Details:</strong><br/>${resolutionDetails}</div>` : ''}
      <p style="font-size: 13px; color: #64748b;">Completed on: ${resolvedAt || new Date().toLocaleString()}</p>
      <p>You can download the official completion PDF directly from your dashboard.</p>
    </div>
  `;
  return await sendEmail({ to, subject, html });
};

/**
 * Send amenity booking confirmation email
 */
const sendBookingConfirmation = async ({ to, name, bookingNumber, amenityName, bookingDate, slotName, totalPrice, apartmentNumber }) => {
  const subject = `Booking Confirmed: ${amenityName} (${bookingNumber})`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <div style="background-color: #f0fdf4; padding: 12px 16px; border-radius: 6px; margin-bottom: 16px;">
        <span style="font-size: 13px; font-weight: bold; color: #16a34a;">RESERVATION CONFIRMED</span>
      </div>
      <h2 style="color: #0f172a; margin-top: 0;">Amenity Pass: ${amenityName}</h2>
      <p>Hello ${name},</p>
      <p>Your reservation for <strong>${amenityName}</strong> has been confirmed.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
        <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Booking Ref:</td><td><strong>${bookingNumber}</strong></td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Apartment:</td><td>${apartmentNumber}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Date:</td><td>${bookingDate}</td></tr>
        ${slotName ? `<tr><td style="padding: 6px 0; color: #64748b;">Slot:</td><td><strong>${slotName}</strong></td></tr>` : ''}
        <tr><td style="padding: 6px 0; color: #64748b;">Amount:</td><td>₹${totalPrice}</td></tr>
      </table>
      <p>Please present your booking pass or confirmation number if requested at the facility desk.</p>
    </div>
  `;
  return await sendEmail({ to, subject, html });
};

/**
 * Send billing notification email
 */
const sendBillingNotification = async ({ to, name, billNumber, title, amount, dueDate, apartmentNumber }) => {
  const subject = `Invoice Generated: ${billNumber} - ₹${amount}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #0f172a; margin-top: 0;">New Bill Generated: ${billNumber}</h2>
      <p>Hello ${name},</p>
      <p>A new bill has been generated for apartment <strong>${apartmentNumber}</strong>.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
        <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Bill Reference:</td><td><strong>${billNumber}</strong></td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Description:</td><td>${title}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Total Amount:</td><td><strong style="color: #2563eb; font-size: 16px;">₹${amount}</strong></td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Due Date:</td><td>${dueDate}</td></tr>
      </table>
      <p>Please review and settle the payment on the resident portal before the due date.</p>
    </div>
  `;
  return await sendEmail({ to, subject, html });
};

module.exports = {
  sendRegistrationConfirmation,
  sendPasswordResetEmail,
  sendComplaintAcknowledgement,
  sendComplaintCompletion,
  sendBookingConfirmation,
  sendBillingNotification
};
