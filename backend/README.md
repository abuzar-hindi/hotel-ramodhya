# Hotel Ramodhya — Backend API & Realtime Server

Express + TypeScript + MongoDB (Mongoose) + Socket.IO backend serving both the guest website (`frontend/`) and reception admin panel (`admin/`).

## Prerequisites

- Node.js 20+
- MongoDB 6+ running as a **replica set** (required for multi-document ACID transactions).
  - Production: MongoDB Atlas or a self-hosted replica set (`rs.initiate()`).
  - Local development on Windows (using the installed MongoDB 8 binary without changing the Windows service):
    ```powershell
    New-Item -ItemType Directory -Force -Path backend\.mongo-rs0 | Out-Null
    & "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" --replSet rs0 --port 27018 --dbpath backend\.mongo-rs0 --bind_ip 127.0.0.1
    ```
    Then initiate `rs0` once (see `MONGODB_URI=mongodb://127.0.0.1:27018/hotel_ramodhya?replicaSet=rs0`).

## Environment Configuration

Copy `.env.example` to `.env` inside `backend/` and configure:

- `MONGODB_URI`: MongoDB replica-set connection string
- `ALLOWED_ADMIN_ORIGINS`: exact comma-separated admin origins (e.g. `https://admin.ramodhya.com`)
- `ALLOWED_PUBLIC_ORIGINS`: exact comma-separated guest website origins (e.g. `https://ramodhya.com`)
- `ADMIN_APP_URL`: trusted admin URL used to build password reset links
- `SESSION_COOKIE_NAME`, `SESSION_TTL_HOURS`, `COOKIE_SECURE`, `COOKIE_SAME_SITE`, `COOKIE_DOMAIN`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

## Run Commands

```bash
cd backend
npm install
npm run seed          # Safely seeds initial rooms, amenities, gallery, FAQs, and settings if empty
npm run dev           # Starts API + Socket.IO server on http://localhost:4000
```

Production build & run:

```bash
npm run typecheck
npm run build
npm run start
```

## Admin Account Management & Password Recovery

1. **Create the first admin (interactive hidden password prompt — never pass passwords on CLI):**
   ```bash
   cd backend
   npm run admin:create -- --email admin@ramodhya.com --name "Hotel Manager"
   ```
   Duplicate emails are rejected. Passwords are hashed with **Argon2id**.

2. **Change a known password (signed-in admin):**
   Use **Account & Security** in the admin panel (`POST /api/admin/auth/change-password`). Rotates the current session and revokes all other sessions.

3. **Forgot / reset password (via configured SMTP email):**
   Use **Forgot Password** on the admin sign-in screen (`POST /api/admin/auth/forgot-password`). Sends a single-use, short-lived reset link built from `ADMIN_APP_URL`. Resetting invalidates older reset tokens and revokes all active sessions.

4. **Server-owner CLI password recovery (when email is unavailable):**
   ```bash
   cd backend
   npm run admin:reset-password -- --email admin@ramodhya.com
   ```
   Prompts securely for the new password and immediately revokes all active admin sessions and pending reset tokens.

## Production Deployment & WebSocket Notes

- Deploy `admin` and `backend` on a same-site domain pair (e.g., `admin.ramodhya.com` and `api.ramodhya.com` with `COOKIE_DOMAIN=.ramodhya.com`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=lax`) or behind one reverse proxy so `HttpOnly` session cookies and CSRF protection work cleanly.
- If running behind Nginx/Caddy/Cloudflare/ALB, enable **HTTP/1.1 `Upgrade: websocket` and `Connection: upgrade`** headers on `/socket.io/` and set `TRUST_PROXY=true`.
- Keep `backend` as a single stateful instance unless a Socket.IO Redis adapter is configured for multi-instance fan-out.
