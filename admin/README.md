# Hotel Ramodhya — Admin Panel

Reception and operations workspace for **Hotel Ramodhya** (Ram Path, Ayodhya), connected to the shared Express + MongoDB + Socket.IO backend.

## Configuration

Copy `.env.example` to `.env.local` (or set environment variables):

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

## Run Commands

```bash
cd admin
npm install
npm run dev
```

- Development server runs on `http://localhost:3001` (or `npx next dev -p 3002` if 3001 is occupied).
- Verification commands:
  - `npm run typecheck`
  - `npm run lint`
  - `npm run build`
  - `npm run start`

## Authentication & Realtime Updates

- Staff authenticate via `HttpOnly` cookie sessions (`POST /api/admin/auth/login`) with Argon2id password hashing and CSRF token verification.
- Demo login and demo sample data have been removed. Create the first admin account from `backend/` using `npm run admin:create -- --email <email>`.
- Password recovery is available via `/forgot-password` (SMTP email) or server-owner CLI recovery (`npm run admin:reset-password` in `backend/`).
- Signed-in sessions connect a shared `socket.io-client` instance (`websocket` primary transport) that receives `enquiry:created` events, refreshes Enquiries & Dashboard counts, and automatically syncs on reconnect and tab visibility changes.

## Cloudinary Media Uploads

- Room photos, hotel-wide amenity icons, and gallery images upload from the user's device via `POST /api/admin/media/upload` (validated and stored in Cloudinary by `backend/`).
- No manual image URL/path inputs remain in admin forms; unattached uploads from cancelled or failed edits are cleaned up safely.
