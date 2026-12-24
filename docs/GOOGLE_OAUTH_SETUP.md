# Google OAuth 2.0 Integration & Setup Guide

This guide explains how to configure Google OAuth 2.0 authentication for the Apartment Management System.

---

## 1. Create Google Cloud Project Credentials

1. Navigate to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project named **Apartment Management System** (or select an existing project).
3. Open **APIs & Services** > **OAuth consent screen**:
   - Choose User Type: **External**.
   - Fill in App Name: `Greenwood Heights Portal`.
   - Add User Support Email and Developer Contact Email.
   - Under Scopes, select `email`, `profile`, and `openid`.
   - Add Test Users if your project is in Testing status.
4. Navigate to **APIs & Services** > **Credentials**:
   - Click **Create Credentials** > **OAuth client ID**.
   - Application type: **Web application**.
   - Name: `Apartment Management Client`.
   - **Authorized JavaScript origins**:
     - `http://localhost:5173`
     - `http://localhost:5000`
   - **Authorized redirect URIs**:
     - `http://localhost:5000/api/auth/google/callback`
     - `http://localhost:5173/login`
5. Click **Create** to receive your **Client ID** and **Client Secret**.

---

## 2. Configure Backend `.env`

In `backend/.env`:
```env
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

In `frontend/.env`:
```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

---

## 3. Important Role-Based Security Rules

Adhering to project specifications:
- **No Automatic Role Assignment**: A user authenticating through Google OAuth cannot automatically assign themselves an arbitrary role or register an admin account.
- **Account Verification**: The Google email must match an existing verified resident or admin account in the `users` table. If the email is not yet registered, the backend returns:
  ```json
  {
    "success": false,
    "requiresRegistration": true,
    "message": "No registered resident account found for this Google email. Please register as an Owner or Tenant first."
  }
  ```
- **Local Testing Simulation**: When running locally without active Google Cloud API keys, clicking the Google Sign-In button prompts for a registered email (e.g. `admin@greenwood.com` or `rahul.tenant@greenwood.com`) to demonstrate the complete OAuth token exchange and session creation flow.
