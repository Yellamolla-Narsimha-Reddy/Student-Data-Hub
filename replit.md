# Student Dashboard

## Overview

A full-stack academic student dashboard application that lets students track their marks/GPA, attendance, timetable, tasks, and announcements. The app features a premium, modern UI with glassmorphism design elements. It uses Replit Auth (OpenID Connect) for authentication — there are no custom login/signup forms. The backend seeds demo data for new users on first login.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management with aggressive caching (`staleTime: Infinity`)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming. Custom glassmorphism effects (`glass`, `noise`, `mesh-bg` utility classes). Two font families: Fraunces (display/headings) and Plus Jakarta Sans (body)
- **Form Validation**: Zod schemas on the client side, matching shared schemas
- **Build Tool**: Vite with React plugin

### Key Frontend Patterns
- All API route definitions and Zod schemas live in `@shared/routes` — the frontend imports `api` and `buildUrl` from there
- Custom hooks per domain (`use-auth`, `use-profile`, `use-marks`, `use-attendance`, `use-tasks`, `use-timetable`, `use-announcements`, `use-subjects`)
- `parseWithLogging` helper wraps Zod parsing with console error output for debugging
- `DashboardLayout` component wraps authenticated pages with topbar + side navigation
- Auth guard in `DashboardLayout` redirects to `/api/login` when unauthenticated

### Backend
- **Runtime**: Node.js with Express
- **Language**: TypeScript, executed via `tsx` in development
- **API Design**: RESTful JSON API under `/api/*` prefix. Route definitions shared between client and server via `shared/routes.ts`
- **Build**: Custom build script using esbuild for server bundling and Vite for client bundling. Server outputs to `dist/index.cjs`, client to `dist/public/`

### Database
- **Database**: PostgreSQL (required, connected via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for automatic Zod schema generation from table definitions
- **Schema Location**: `shared/schema.ts` (main) and `shared/models/auth.ts` (auth tables)
- **Migrations**: Managed via `drizzle-kit push` (push-based, no migration files needed for dev)
- **Tables**: `users`, `sessions`, `student_profiles`, `semesters`, `subjects`, `marks`, `attendance_records`, `timetable_entries`, `tasks`, `announcements`
- **Session Store**: `connect-pg-simple` storing sessions in the `sessions` PostgreSQL table

### Authentication
- **Method**: Replit Auth via OpenID Connect (OIDC)
- **Flow**: Passport.js with `openid-client/passport` Strategy
- **Endpoints**: `/api/login` and `/api/logout` (handled by Replit Auth integration), `/api/auth/user` returns current user
- **Session**: Express sessions stored in PostgreSQL with 1-week TTL
- **Important**: The `users` and `sessions` tables are mandatory for Replit Auth — never drop them

### Data Flow
- Shared route contract in `shared/routes.ts` defines method, path, input schema, and response schemas for every endpoint
- Server validates inputs with Zod, client validates responses with Zod
- Storage layer (`server/storage.ts`) implements an `IStorage` interface with all CRUD operations
- All data is scoped per user (userId from auth session)
- Demo data is seeded automatically for new users

### Path Aliases
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets` → `attached_assets/`

## External Dependencies

- **PostgreSQL**: Primary database, must be provisioned with `DATABASE_URL` env var
- **Replit Auth (OIDC)**: Authentication provider via `ISSUER_URL` (defaults to `https://replit.com/oidc`). Requires `REPL_ID` and `SESSION_SECRET` env vars
- **Google Fonts**: Fraunces and Plus Jakarta Sans loaded via CSS import
- **Radix UI**: Full suite of accessible UI primitives (dialog, dropdown, tabs, toast, etc.)
- **Recharts**: Charting library (available via shadcn chart component)
- **date-fns**: Date formatting and manipulation
- **Lucide React**: Icon library used throughout the UI