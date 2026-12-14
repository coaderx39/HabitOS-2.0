# Habit OS 2.0 — Product Blueprint

## Product promise
A student-first personal operating system that helps students plan realistically, build consistency, focus deeply, retain what they learn, understand their progress, and recover when life does not go to plan.

## Product principles
1. Make the next useful action obvious.
2. Make planning realistic and adjustable.
3. Protect user agency: AI recommends; the user decides.
4. Prefer consistency and recovery over streak pressure or punishment.
5. Keep core workflows fast, calm, accessible, and mobile-first.
6. Store user data reliably and make it portable.
7. Every feature must solve a real student problem.

## Audience
Students across school, college/university, competitive-exam preparation, and self-study. Setup and terminology adapt to the user's context; the product remains one coherent application.

## Information architecture
- Today: daily command centre, priorities, schedule, quick capture, progress and recovery.
- Habits: flexible routines, schedules, completion history, gentle consistency insights.
- Planner: tasks, assignments, exams, projects, deadlines, calendar and realistic day planning.
- Focus: distraction-minimal focus sessions, timer, session notes and history.
- Knowledge: subjects/topics, notes, revision queue, spaced review and study history.
- Progress: trends, weekly reviews, reflection and recovery suggestions.
- Settings: profile, study context, appearance, accessibility, notifications, privacy, export/import and sync.

## Core workflows
### Onboarding
Choose student context, timezone, typical week, subjects or areas, goals, preferred planning style, and optional reminders. Allow skipping and editing later.

### Daily planning
Collect deadlines and routines, propose a manageable plan, let the student choose priorities, estimate available time, and make rescheduling simple.

### Habits
Create flexible habits with schedule rules, track completion/skip, preserve historical records, and show trends without punitive streak loss.

### Focus
Start a focus session, pause/resume/end safely, record duration and optional notes, and review history. Do not force gamification.

### Learning and revision
Organise subjects and topics, capture notes, schedule reviews, record recall confidence, and surface due revision in the daily plan.

### Recovery
When a day is missed, avoid guilt language. Recalculate from current reality, preserve important deadlines, and offer a small next step.

### Intelligence
Use deterministic application logic for dates, totals, schedules, streak-like measures and revision intervals. Retrieve only relevant user-authorised context. AI may explain patterns and propose changes, but must never silently edit user data or fabricate calculations.

## Feature decisions
### Core
Today dashboard, habits, planner/calendar, focus timer/history, knowledge/topics/notes, revision queue, progress/weekly review, settings, backup/export/import.

### Reimagined from the legacy app
- AI Coach becomes contextual weekly reflection and optional planning assistance.
- Second Brain becomes a simpler Knowledge area.
- Active Plan becomes part of Planner and Today.
- Analytics becomes understandable Progress insights.
- Wisdom becomes notes and reflections.
- Urge Interceptor becomes an optional Pause & Reset tool, only if user testing validates it.
- Spiritual/reflection content is optional and never imposed during onboarding.

### Excluded from core
Competitive PvP, elaborate RPG ranks, punitive demotions, artificial currencies/reward shops, noisy visual effects, duplicate dashboards, and features that make users dependent on AI.

## UX direction
Mobile-first, responsive, calm, premium, clear visual hierarchy, accessible contrast, large touch targets, reduced-motion support, meaningful empty states, useful loading/error states, keyboard support, and no unnecessary animation. Design for Android PWA first while remaining responsive on desktop.

## Reliability and privacy
- Local-first data entry with durable browser storage.
- Explicit sync state and retryable background sync; never imply cloud sync succeeded unless confirmed.
- Account-based cloud sync designed around per-user data isolation.
- Full export and restore, not a partial report export.
- Validate inputs and handle conflicts/errors visibly.
- Secrets and AI provider credentials stay server-side.
- AI context is minimised and user-controlled.
- No analytics or notifications that expose sensitive study content.

## Acceptance standard
A feature is not complete until its primary workflow, empty/loading/error states, persistence, responsive layout, accessibility basics, and tests are covered. Release requires production build, unit/integration/e2e checks, data export/restore verification, and a manual Android PWA pass.

## Technical direction (subject to validation during implementation)
- Next.js App Router + React + TypeScript.
- Vercel deployment.
- PostgreSQL-backed Supabase for accounts, relational data, storage and row-level security.
- IndexedDB for durable local-first operation, with an explicit sync layer.
- Server-side AI gateway abstraction; provider keys never enter browser storage.
- Schema migrations and automated tests.
- PWA installability and offline-capable core workflows.

Next.js App Router supports server/client component separation; secrets and data access belong on the server where possible. Supabase's Postgres + Auth + Row Level Security model is suitable for relational student data when policies are designed and tested carefully.
