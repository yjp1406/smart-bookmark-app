# 🚀 Project Plan: Smart Bookmark App

**Objective:** Build a high-performance, real-time bookmark manager that demonstrates mastery of the Next.js App Router, Supabase RLS security, and modern UI principles.

---

## 1. Technical Architecture & Stack Strategy

We aren't just checking boxes; we are building a production-ready MVP.

- **Framework:** **Next.js 14+ (App Router)**.
  - _Why:_ Utilizing Server Components for initial data fetching (SEO & Performance) and Client Components for real-time interactivity.
- **Backend/Auth:** **Supabase**.
  - _Why:_ Provides built-in Postgres, instant APIs, and crucially, **Row Level Security (RLS)** to handle the "private to each user" requirement natively in the database layer, not just the application layer.
- **Styling:** **Tailwind CSS**.
  - _Why:_ Rapid UI development with mobile-first responsiveness.
- **Language:** **TypeScript**.
  - _Why:_ Essential for strictly typed codebases; demonstrates professional coding standards.

---

## 2. Database Schema & Security (Supabase)

This is the most critical part for the "Private to each user" requirement. We will not rely on `WHERE` clauses in the frontend alone; we will enforce it at the database level.

### **Table: `bookmarks`**

| Column Name  | Type          | Constraints                              | Description                              |
| :----------- | :------------ | :--------------------------------------- | :--------------------------------------- |
| `id`         | `uuid`        | Primary Key, default `gen_random_uuid()` | Unique ID for the bookmark               |
| `user_id`    | `uuid`        | References `auth.users.id`, Not Null     | Links bookmark to the authenticated user |
| `title`      | `text`        | Not Null                                 | User-defined title                       |
| `url`        | `text`        | Not Null                                 | The link itself                          |
| `created_at` | `timestamptz` | Default `now()`                          | Sorting/History                          |

### **Row Level Security (RLS) Policies**

We will enable RLS on the `bookmarks` table and create two policies:

1.  **SELECT (Read):** `auth.uid() = user_id`
    - _Effect:_ Users can strictly only fetch their own rows.
2.  **ALL (Insert/Update/Delete):** `auth.uid() = user_id`
    - _Effect:_ Users can only modify their own data.

---

## 3. Component Architecture (Next.js App Router)

We will separate concerns by keeping data fetching on the server (initial load) and interaction on the client.

```text
/src
  /app
    /login
      page.tsx        -> Public page with "Sign in with Google" button
    /dashboard
      page.tsx        -> Server Component (Fetches initial bookmarks)
      layout.tsx      -> Common layout (Header, Sign out)
      # Protected route (Middleware check)
  /components
    BookmarkList.tsx  -> Client Component (Handles Realtime subscription)
    AddBookmark.tsx   -> Client Component (Form with optimistic UI)
    Navbar.tsx        -> Displays user avatar & logout
  /lib
    supabase.ts       -> Supabase client setup
```

---

## 4. Development Phase Breakdown

### **Phase 1: Setup & Configuration (Hours 1-2)**

- Initialize Next.js project: `npx create-next-app@latest --typescript --tailwind --eslint`.
- Set up Supabase project.
- Configure Environment Variables (`.env.local`) for Supabase URL and Anon Key.
- **Impressive Touch:** Set up strict TypeScript linting immediately to ensure code quality from commit #1.

### **Phase 2: Authentication (Hours 2-4)**

- Enable Google Provider in Supabase Auth.
- Create the `/login` page using Supabase Auth UI or a custom button.
- **Crucial Step:** Implement Next.js **Middleware** (`middleware.ts`).
  - _Logic:_ If a user tries to access `/dashboard` without a session, redirect to `/login`. If logged in and on `/login`, redirect to `/dashboard`.

### **Phase 3: Database & Core Logic (Hours 4-6)**

- Create the table and RLS policies in the Supabase SQL Editor.
- Test RLS: Try to fetch data without a session to confirm it returns an empty array/error.

### **Phase 4: Real-Time Functionality (Hours 6-10)**

- Build `BookmarkList.tsx`.
- **The "Wow" Factor:** Instead of just fetching data on mount, we will implementing **Supabase Realtime subscriptions**.
  - _Logic:_ Listen for `INSERT` and `DELETE` events on the `bookmarks` table.
  - _UX:_ When a new bookmark comes in (even from another tab), the UI updates instantly without a refresh.

### **Phase 5: CRUD Operations & UI Polish (Hours 10-15)**

- **Add Bookmark:** Create a form with validation (ensure URL is valid).
- **Delete Bookmark:** Add a trash icon with a confirmation interaction.
- **Styling:** Use a clean, minimal aesthetic (e.g., card layout, hover effects).
- **Bonus UI Feature:** Use an API (like `microlink` or a simple favicon fetcher) to automatically grab the favicon of the URL being saved. This makes the UI look significantly better than just text.

---

## 5. Deployment & Submission Strategy (The Final 10%)

The prompt specifically mentions the README. This is your chance to explain your engineering decisions.

### **1. Deployment (Vercel)**

- Connect GitHub repo to Vercel.
- Add Environment Variables in Vercel settings.
- Verify the build logs are clean (no warnings).

### **2. The "Impressive" README Structure**

Don't just dump the code. Structure the README like a professional engineering document:

- **Project Title & Screenshot:** A nice header image.
- **Features:** Bullet points of what works.
- **Tech Stack Decision Matrix:** Explain _why_ you chose App Router (Performance) and Supabase (RLS Security).
- **Challenges & Solutions:**
  - _Example:_ "Challenge: keeping state synced across tabs. Solution: Implemented Supabase Realtime subscriptions listening to Postgres changes."
  - _Example:_ "Challenge: ensuring type safety with Supabase. Solution: Generated TypeScript definitions using `supabase gen types`."
- **How to Run Locally:** Clear steps (`npm install`, `.env` setup).

---

## 6. Checklist for "Impressing the Manager"

- [ ] **Empty States:** Does the dashboard look good when there are 0 bookmarks? (Add a "Create your first bookmark" illustration).
- [ ] **Loading States:** Use Skeleton loaders while fetching data, don't just show a blank screen.
- [ ] **Error Handling:** If the URL is invalid, show a friendly toast notification (e.g., using `sonner` or `react-hot-toast`), not a generic alert.
- [ ] **URL Validation:** Ensure the user actually types a URL (starts with http/https).
- [ ] **Auto-Title (Bonus):** If possible, try to fetch the `<title>` tag of the URL automatically so the user doesn't have to type it.
