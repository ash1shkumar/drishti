# Drishti - Kochi Metro Intelligence Platform

Drishti is a next-generation Metro Operations Intelligence platform built for the Kochi Metro Rail Limited (KMRL). It provides a unified interface for fleet management, AI-powered scheduling, safety compliance, and real-time transit intelligence.

## 🚀 Architecture

Drishti is built using the **Next.js App Router (14+)** for optimal performance, server-side data fetching, and robust Role-Based Access Control (RBAC).

### Technology Stack
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Custom UI, no heavy UI libraries)
- **Database/Auth**: Supabase (PostgreSQL)
- **UI Components**: Lucide React (Icons), Recharts (Data Visualization)
- **State Management**: React Context (`LangProvider` for Malayalam/English i18n)

## 📂 Project Structure

```text
drishti/
├── src/
│   ├── app/                    # Next.js App Router root
│   │   ├── (auth)/             # Unauthenticated routes
│   │   │   ├── login/page.tsx  # Login flow
│   │   │   └── page.tsx        # Landing Page
│   │   ├── (dashboard)/        # Authenticated & RBAC protected routes
│   │   │   ├── layout.tsx      # Dashboard Shell (Sidebar + Header)
│   │   │   ├── admin/          # System Administrator Workspace
│   │   │   ├── station-master/ # Station Master Workspace
│   │   │   ├── control-operator/# Control Operator Workspace
│   │   │   ├── maintenance/    # Maintenance Lead Workspace
│   │   │   └── safety/         # Safety Officer Workspace
│   ├── components/             # Reusable React components
│   │   ├── features/           # Role-specific dashboard widgets
│   │   ├── ui/                 # SharedUI components (Buttons, Cards, Badges)
│   ├── lib/                    # Utilities, Contexts, Types
│   └── styles/                 # Custom Tailwind CSS configuration
├── supabase/
│   └── schema.sql              # Canonical database schema & RLS policies
├── scripts/                    # Utilities for DB seeding
└── public/                     # Static assets
```

## 🔒 Security & RBAC

Drishti utilizes a strict **Role-Based Access Control** architecture powered by Next.js and Supabase.
1. **Authentication:** Handled securely via Supabase Auth `signInWithPassword`.
2. **Session Integrity:** `src/proxy.ts` (Next.js Middleware) intercepts requests to refresh session cookies.
3. **Authorization:** Server-side route layouts strictly enforce `requireRole` before rendering any role-specific workspace (Admin, Safety, Maintenance, etc.).
4. **Database RLS:** Row-Level Security ensures users can only read/write data associated with their department and clearance level.

> **Warning:** Do not commit `.env` or `.env.local` to version control. The `SUPABASE_SERVICE_ROLE_KEY` is highly sensitive and should only be securely injected in deployment environments.

## ⚙️ Local Development

### 1. Environment Setup
Copy the `.env.example` template:
```bash
cp .env.example .env.local
```
Fill in your Supabase credentials:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### 2. Database Provisioning
Run the canonical schema against your Supabase project using the SQL Editor or CLI:
```bash
# Apply schema to database
supabase db push # OR manually execute supabase/schema.sql
```
To provision the 5 default prototype users (Admin, Station Master, Control Operator, Maintenance Lead, Safety Officer), run:
```bash
npx tsx scripts/provision_users.ts
```

### 3. Running the App
Install dependencies and start the development server:
```bash
npm install
npm run dev
```
Access the application at [http://localhost:3000](http://localhost:3000).


## 🌏 Internationalization (i18n)

Drishti provides native support for English and Malayalam. The language state is managed globally via the `LangProvider` context, which dynamically toggles strings throughout the user interface.