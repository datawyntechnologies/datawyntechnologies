# Datawyn Technologies

Marketing website and CMS for Datawyn Technologies — a React + TypeScript frontend served by an Express API with MongoDB persistence, dynamic SEO, and a full admin panel.

## Features

### Public Website
- **Pages**: Home, Services (with detail pages), Work/Portfolio (with case-study detail pages), About, Blog (with article pages), Careers (with job detail pages), and Contact.
- **Smooth scrolling**: Lenis-powered inertial scroll synced with GSAP ScrollTrigger.
- **Animations**: GSAP scroll-driven animations, marquees, parallax, and scroll-scrubbed sequences (lazy-loaded via `loadGsap`).
- **Responsive carousels** for mobile with touch/scroll snapping.
- **Contact & careers forms**: project inquiries and job applications submitted to the API and stored in the database.

### CMS (Admin Panel at `/admin`)
- Email/password admin authentication (JWT). Credentials come from `ADMIN_EMAIL`/`ADMIN_PASSWORD` env vars, or a one-time in-app bootstrap claim when no env password is set.
- CRUD management for:
  - Company info (brand, contact details, social links, footer columns, hero/about images)
  - Services
  - Portfolio / case studies
  - Team members
  - Testimonials
  - Blog posts (draft/published)
  - Job openings (open/closed)
  - SEO settings per route
- **Lead management**: view/update/delete job applications and project inquiries.
- **Image uploads**: base64 upload endpoint with MIME allowlist, magic-byte validation, and 5 MB limit; files served from `/uploads`.

### SEO
- Dynamic `sitemap.xml` and `robots.txt` generated from database content.
- Per-route meta/OG tag resolution with server-side HTML injection for crawlers.
- `<SeoHead>` client-side fallback for SPA navigations.

### Data Layer
- **MongoDB** via Mongoose when `MONGODB_URI` is set.
- **Local JSON fallback** (`data/store.json`) when MongoDB is unavailable — useful for local development.
- Public bootstrap endpoint `GET /api/data` returns all public content in one payload.

### Infrastructure
- Vite + React 19 frontend, Express API, TypeScript throughout.
- Production build serves `dist/` with the API bundled (`server.js`) for non-Vercel hosts.
- Vercel serverless deployment via `api/index.ts` + `vercel.json` rewrites.
- Response compression, cache headers for hashed assets, and a central async error handler.

## Tech Stack

React 19, TypeScript, Vite, Tailwind CSS 4, Express, Mongoose/MongoDB, GSAP + ScrollTrigger, Lenis, Zod, React Router 7, Lucide icons.

## Getting Started

**Prerequisites:** Node.js 22

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` (see `.env.example`):

   ```env
   PORT=3000
   APP_URL=http://localhost:3000
   MONGODB_URI=mongodb+srv://...   # optional — falls back to data/store.json
   ADMIN_EMAIL=you@example.com
   ADMIN_PASSWORD=your-password
   JWT_SECRET=your-secret
   ```

3. Run the dev server (API + Vite middleware on one port):

   ```bash
   npm run dev
   ```

4. Open http://localhost:3000 — admin panel at `/admin`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server with Vite HMR (`tsx server.ts`) |
| `npm run build` | Production build (`vite build` + bundled `server.js`) |
| `npm start` | Run production server (`NODE_ENV=production node server.js`) |
| `npm run lint` | Typecheck (`tsc --noEmit`) |

## Deployment

### Vercel

The repo is configured for Vercel (`vercel.json`, `api/index.ts`). Set the same environment variables in the Vercel project settings — **`MONGODB_URI` is required in Production**, otherwise the site falls back to an empty ephemeral `/tmp` store and no content will load.

### Any Node host

```bash
npm run build
npm start
```

Requires `MONGODB_URI` (or accepts the local `data/store.json` fallback on persistent disks).

## Project Structure

```
├── api/index.ts          # Vercel serverless entry
├── server.ts             # Express app: API routes, SEO injection, static hosting
├── server/               # auth, db (Mongo + local store), models, seo, validation
├── src/
│   ├── pages/            # Route pages (Home, Services, Work, About, Blog, Careers, Contact, Admin)
│   ├── components/       # Layout, SEO, motion, admin UI components
│   ├── context/          # Agency (public data) and Auth providers
│   ├── lib/              # lenis (smooth scroll), loadGsap (lazy GSAP)
│   └── types/            # Shared TypeScript types
├── data/                 # Local JSON store + uploaded images (gitignored)
└── vercel.json           # Rewrites, headers, function config
```
