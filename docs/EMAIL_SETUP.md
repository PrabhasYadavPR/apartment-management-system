# Email Service Configuration Guide

The Apartment Management System provides automated transactional emails for:
- Account Registration Confirmation (with assigned unit details)
- Password Reset (secure token expiration link)
- Complaint Acknowledgement (when maintenance ticket is logged)
- Complaint Completion (when ticket is marked Resolved / Closed)
- Amenity Booking Confirmation (with booking ref & slot details)
- Billing Notifications (when new invoices are issued)

---

## 1. Local Development Simulation (Out-of-the-Box)

If no SMTP or external email credentials are set in `backend/.env`, the system automatically operates in **Safe Simulation Mode**. All email dispatches are formatted and output cleanly to the Node.js server console:

```
================== [SIMULATED EMAIL NOTIFICATION] ==================
To: rahul.tenant@greenwood.com
From: "Greenwood Apartment Management" <notifications@greenwoodapartments.com>
Subject: Booking Confirmed: Playground (BKG-2026-7842)
Body:
Your reservation for Playground on 2026-11-05 (Morning Slot) is confirmed.
====================================================================
```

This guarantees that local college project evaluations run immediately without external dependency failures!

---

## 2. Using Brevo (Formerly Sendinblue)

1. Sign up at [Brevo.com](https://www.brevo.com/).
2. Navigate to **SMTP & API** > **API Keys**.
3. Generate a new API key.
4. Update `backend/.env`:
   ```env
   EMAIL_PROVIDER=brevo
   EMAIL_API_KEY=your_brevo_api_key_here
   EMAIL_FROM=notifications@yourdomain.com
   EMAIL_FROM_NAME=Greenwood Apartment Management
   ```

---

## 3. Using Standard SMTP (e.g. Gmail App Password)

1. Go to your Google Account > **Security** > **2-Step Verification**.
2. Scroll down to **App Passwords**.
3. Create an App Password with the name `Apartment System`.
4. Copy the generated 16-character password into `backend/.env`:
   ```env
   EMAIL_PROVIDER=smtp
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_16_char_app_password
   EMAIL_FROM=your_email@gmail.com
   EMAIL_FROM_NAME=Greenwood Apartment Management
   ```

---

## 4. Using Resend

1. Sign up at [Resend.com](https://resend.com/).
2. Generate an API Key in the Resend dashboard.
3. Update `backend/.env`:
   ```env
   EMAIL_PROVIDER=resend
   EMAIL_API_KEY=re_your_api_key_here
   EMAIL_FROM=onboarding@resend.dev
   EMAIL_FROM_NAME=Greenwood Apartment Management
   ```
