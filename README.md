# 🔖 Smart Bookmarks

A high-performance, real-time bookmark manager built with Next.js 14+ App Router and Supabase. Features Google OAuth authentication, real-time sync across devices, and enterprise-grade security with Row Level Security (RLS).

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-green?style=flat-square&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8?style=flat-square&logo=tailwindcss)

## ✨ Features

- **🔐 Secure Authentication** - Google OAuth with Supabase Auth
- **⚡ Real-time Sync** - Bookmarks update instantly across all tabs/devices via Postgres Realtime
- **🛡️ Row Level Security** - Data isolation enforced at the database level, not just application code
- **🎨 Modern UI** - Clean, responsive design with Tailwind CSS
- **📱 Mobile-first** - Fully responsive across all device sizes
- **🌐 Favicon Auto-fetch** - Automatically displays website favicons for visual recognition
- **🔔 Toast Notifications** - User-friendly feedback with Sonner

---

## 🏗️ Tech Stack Decision Matrix

| Technology | Choice | Why |
|------------|--------|-----|
| **Framework** | Next.js 14+ (App Router) | Server Components for SEO/performance, Client Components for interactivity |
| **Database** | Supabase (Postgres) | Built-in RLS, Realtime subscriptions, instant APIs |
| **Auth** | Supabase Auth | Seamless OAuth integration, session management |
| **Styling** | Tailwind CSS | Rapid development, mobile-first, consistent design system |
| **Language** | TypeScript | Type safety, better DX, fewer runtime errors |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- A Supabase project ([Create one here](https://supabase.com/dashboard))

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/smart-bookmark-app.git
cd smart-bookmark-app
npm install
```

### 2. Configure Supabase

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to **Settings > API**
3. Copy your **Project URL** and **anon/public key**

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Set Up Database

Run the SQL in `supabase/schema.sql` in your Supabase SQL Editor. This creates:
- `bookmarks` table with proper schema
- Row Level Security policies
- Realtime publication

### 4. Enable Google OAuth

1. In Supabase Dashboard, go to **Authentication > Providers**
2. Enable **Google** provider
3. Add your Google OAuth credentials ([Get them here](https://console.developers.google.com/))
4. Set your redirect URL: `https://your-project.supabase.co/auth/v1/callback`

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
src/
├── app/
│   ├── auth/callback/     # OAuth callback handler
│   ├── dashboard/         # Protected dashboard (Server + Client)
│   ├── login/             # Public login page
│   └── layout.tsx         # Root layout
├── components/
│   ├── AddBookmark.tsx    # Modal form with validation
│   ├── BookmarkList.tsx   # Realtime list with subscriptions
│   ├── BookmarkSkeleton.tsx # Loading skeleton
│   └── Navbar.tsx         # Header with user menu
├── lib/supabase/
│   ├── client.ts          # Browser Supabase client
│   ├── server.ts          # Server Supabase client
│   └── middleware.ts      # Session management
├── middleware.ts          # Route protection
└── types/
    └── database.ts        # TypeScript definitions
```

---

## 🔒 Security Architecture

### Row Level Security (RLS)

Data privacy is enforced at the **database level**, not just in application code:

```sql
-- Users can ONLY access their own bookmarks
CREATE POLICY "Users can view own bookmarks" 
  ON bookmarks FOR SELECT 
  USING (auth.uid() = user_id);
```

This means even if there's a bug in the frontend, users **cannot** access other users' data.

### Route Protection

The middleware handles authentication state:
- `/dashboard/*` requires authentication → redirects to `/login`
- `/login` with active session → redirects to `/dashboard`
- `/` intelligently routes based on auth state

---

## 🎯 Key Engineering Decisions

### Challenge: Real-time sync across tabs
**Solution:** Implemented Supabase Realtime subscriptions listening to Postgres `INSERT`, `UPDATE`, and `DELETE` events. The UI updates instantly without polling.

### Challenge: Type safety with Supabase
**Solution:** Created typed interfaces in `types/database.ts` for the `bookmarks` table. All Supabase clients are typed with `Database` generic.

### Challenge: Server vs Client component architecture
**Solution:** 
- Server Components: Initial data fetch, SEO, layout
- Client Components: Interactivity, real-time subscriptions, form handling

---

## 📦 Deployment (Vercel)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

---

## 📝 License

MIT © 2026
