# Hotel Ramodhya — Next.js App Router Website

Production-ready Next.js (App Router + TypeScript) website for **Hotel Ramodhya** on Ram Path, Ayodhya. Built with a clean white, warm dark espresso, and orange (`#f56c1d`) design system, authentic property photography, and an end-to-end date availability and booking enquiry workflow prepared for Phase 2 backend reservation sync.

## Getting Started

### Prerequisites
- Node.js 20+ (verified on Node.js v22.19.0)
- npm 10+

### Installation & Commands
```bash
npm install          # Install dependencies
npm run dev          # Start local development server (http://localhost:3000)
npm run typecheck    # Run TypeScript type checking (tsc --noEmit)
npm run lint         # Run ESLint checks
npm run build        # Build production bundle
npm run start        # Start production server (http://localhost:3000)
```

## Environment Variables & Phase 2 Backend Integration

Copy `.env.example` to `.env.local` (or configure in your hosting platform):

| Variable | Purpose | Default / Status |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical production base URL used for metadata, Open Graph, `sitemap.xml`, and `robots.txt` (no trailing slash) | `https://ramodhya.com` |
| `NEXT_PUBLIC_GTM_ID` | Google Tag Manager container ID (leave empty to disable) | `GTM-NDPKQT8B` |
| `NEXT_PUBLIC_AVAILABILITY_API_URL` | **Phase 2:** GET endpoint accepting `?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&adults=N&children=N` and returning `{ availableRoomSlugs: string[], message?: string }` | Unset (uses honest enquiry fallback without hardcoded stock counts) |
| `NEXT_PUBLIC_ENQUIRY_API_URL` | **Phase 2:** POST endpoint accepting `BookingEnquiryPayload` JSON from `src/components/BookingEnquiryForm.tsx` | Unset (provides immediate WhatsApp, Email, and online booking desk handoff with preserved dates) |

### Booking & Availability Architecture (Phase 1 -> Phase 2)
The frontend implements the full guest flow (`Check dates -> View room types -> View room details -> Send Booking Enquiry`) across:
- `src/lib/availability.ts`: Typed query/response contracts, date validation, URL search param helpers (`checkIn`, `checkOut`, `adults`, `children`), and `lookupAvailability()` / `submitBookingEnquiry()`.
- `src/components/AvailabilityBar.tsx`: Labelled check-in/check-out/adults/children search bar on `/` and `/rooms`.
- `src/components/RoomsExplorer.tsx`: Handles `loading`, `available`, `fallback`, `no_availability`, and `error` UI states on `/rooms`.
- `src/components/BookingEnquiryForm.tsx`: Used on `/hotel-ramodhya-premium-deluxe-room` and `/contactus`; preserves selected stay dates and guest counts from the availability step.

**What still needs backend integration in Phase 2:**
1. Reservation inventory database / admin booking table API connected via `NEXT_PUBLIC_AVAILABILITY_API_URL` (so live availability reflects confirmed, edited, and cancelled bookings).
2. Enquiry submission API endpoint (`NEXT_PUBLIC_ENQUIRY_API_URL`) to persist guest enquiries directly into the admin dashboard and trigger automated notifications.

## Project Structure

- **Site config, contact info, directions & navigation**: `src/data/site.ts`
- **Rooms & hero slides**: `src/data/rooms.ts`
- **Amenities**: `src/data/amenities.ts`
- **Nearby attractions**: `src/data/attractions.ts`
- **Gallery photos**: `src/data/gallery.ts`
- **FAQs & blog articles**: `src/data/faqs.ts`, `src/data/blogs.ts`
- **Availability & enquiry helpers**: `src/lib/availability.ts`
- **SEO & JSON-LD builders**: `src/lib/seo.ts`
- **Design system & scroll reveals**: `src/app/globals.css`, `src/app/aos.css`

## Routes & Legacy Redirects

All canonical App Router pages and permanent `308` `.html` redirects (`next.config.ts`) are active:
- `/` (`/index.html` -> `/` 308 redirect)
- `/about`, `/rooms`, `/hotel-ramodhya-premium-deluxe-room`, `/amenities`, `/gallery`, `/attractions`, `/blogs`, `/faqs`, `/contactus`, `/privacy-policy`, `/terms-and-conditions`, `/cancellation-policy`
- 5 travel article routes via `src/app/[slug]/page.tsx`
- Custom 404 via `src/app/not-found.tsx`
- Technical SEO routes: `/sitemap.xml`, `/robots.txt`, `/google22cf1ee918fad0cb.html`
