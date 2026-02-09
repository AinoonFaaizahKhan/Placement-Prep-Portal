# Replit.md

## Overview

This is a **Placement Coding Portal** — a full-stack LeetCode-like platform designed for students to practice coding problems, submit solutions, and track their performance for technical placement preparation. Admins can manage problems and register students.

Key capabilities:
- In-browser code editor (Monaco) supporting Python, C, C++, and Java
- Server-side code compilation and execution with process isolation
- Problem management with difficulty levels, test cases, and time/memory limits
- Student dashboard with stats, submission history, and leaderboard
- Role-based access control (Student / Admin)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React with TypeScript, bundled by Vite
- **Routing**: `wouter` (lightweight client-side router)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS
- **State Management**: TanStack React Query for server state; no separate client state library
- **Code Editor**: Monaco Editor via `@monaco-editor/react`
- **Charts**: Recharts for dashboard visualizations
- **Markdown**: `react-markdown` with `remark-gfm` for rendering problem descriptions
- **Forms**: React Hook Form with Zod resolvers for validation
- **Styling**: Tailwind CSS with CSS variables for theming (dark mode by default, "Deep Space" theme). Custom fonts: Outfit (display), Plus Jakarta Sans (body), JetBrains Mono (code)
- **Path aliases**: `@/*` maps to `client/src/*`, `@shared/*` maps to `shared/*`

### Backend
- **Runtime**: Node.js with Express
- **Language**: TypeScript, executed via `tsx` in development
- **API Design**: RESTful JSON API under `/api/*` prefix. Routes and their input/output schemas are defined in `shared/routes.ts` using Zod, shared between frontend and backend for type safety.
- **Authentication**: Session-based auth using `passport` with `passport-local` strategy. Passwords hashed with `scrypt`. Sessions stored in PostgreSQL via `connect-pg-simple`.
- **Authorization**: Role-based — `student` and `admin` roles. Admin-only routes check `req.user.role`.
- **Code Execution**: Custom `CodeExecutor` class in `server/executor.ts` that compiles and runs submitted code in temporary directories under `/tmp/code_execution`. Supports C, C++, Java, and Python. Uses `child_process.exec` with time limits.
- **Build**: Production build uses esbuild for the server and Vite for the client. Output goes to `dist/` (server) and `dist/public/` (client static files).

### Shared Layer (`shared/`)
- `schema.ts`: Drizzle ORM table definitions and Zod insert schemas. This is the single source of truth for the database schema.
- `routes.ts`: API route definitions with paths, methods, input schemas, and response schemas. Used by both client hooks and server route handlers.

### Database
- **Database**: PostgreSQL (required — `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-validation bridges
- **Schema management**: `drizzle-kit push` (via `npm run db:push`) to sync schema to database
- **Tables**:
  - `users` — id, username, password (hashed), role (student/admin), name, createdAt
  - `problems` — id, title, description (markdown), difficulty (Easy/Medium/Hard), timeLimit, memoryLimit, testCases (JSONB array of {input, output}), template (JSONB map of language → starter code)
  - `submissions` — id, userId, problemId, code, language, status (Pending/Accepted/Wrong Answer/TLE/CE/RE), output, executionTime, memoryUsage, createdAt
- **Relations**: Users have many submissions; Problems have many submissions; Submissions belong to one user and one problem.

### Key Pages
- `/login` — Login page (no self-registration; admins create student accounts)
- `/dashboard` — Student stats overview with charts
- `/problems` — Filterable problem list
- `/problems/:id` — Problem detail with markdown description, Monaco code editor, and submission results
- `/leaderboard` — Ranked student performance
- `/admin/problems` — CRUD interface for managing problems (admin only)
- `/admin/students` — Register new student accounts (admin only)

### Development vs Production
- **Dev**: Vite dev server with HMR proxied through Express. Uses `tsx` to run the server.
- **Prod**: Vite builds static assets to `dist/public/`, esbuild bundles server to `dist/index.cjs`. Express serves static files with SPA fallback.

## External Dependencies

### Required Services
- **PostgreSQL**: Required. Must be provisioned and `DATABASE_URL` environment variable set. Used for all data storage and session management.

### Key NPM Packages
- `drizzle-orm` + `drizzle-kit` — ORM and migration tooling
- `express` + `express-session` — HTTP server and session middleware
- `passport` + `passport-local` — Authentication
- `connect-pg-simple` — PostgreSQL session store
- `@monaco-editor/react` — In-browser code editor
- `@tanstack/react-query` — Async server state management
- `recharts` — Dashboard charts
- `react-markdown` + `remark-gfm` — Problem description rendering
- `zod` + `drizzle-zod` — Runtime validation and schema generation
- `wouter` — Client-side routing
- `uuid` — Unique IDs for code execution sandboxes
- shadcn/ui ecosystem (Radix UI, class-variance-authority, tailwind-merge, clsx)

### Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (required)
- `SESSION_SECRET` — Session encryption key (defaults to a hardcoded fallback in dev)