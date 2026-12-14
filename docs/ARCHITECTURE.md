# Architecture — Habit OS 2.0

## Application
- Next.js App Router, React, TypeScript.
- Server Components by default; Client Components only where state, browser APIs, or interaction are needed.
- Feature-oriented modules under `src/features` as the codebase grows; shared UI primitives under `src/components`.
- Keep domain rules out of page components.

## Data ownership
- Domain entities: Profile, StudyContext, Habit, HabitLog, Task, CalendarEvent, Subject, Topic, Note, RevisionItem, FocusSession, Reflection, AIInsight.
- Every user-owned row is scoped to an authenticated user.
- All dates stored as timezone-aware instants or explicit local-date values according to domain meaning; never infer a user's timezone from server time.
- Deterministic calculations (due dates, completion totals, revision scheduling) live in tested domain services.

## Local-first
- IndexedDB is the intended durable local store.
- A repository interface separates UI/domain code from IndexedDB and remote persistence.
- Mutations are committed locally first, then added to a durable outbox.
- Sync worker retries idempotently; each mutation has an ID and version.
- UI distinguishes local-only, syncing, synced, and sync-error states. It never claims a remote write succeeded before confirmation.
- Conflict policy is entity-specific. Do not apply blanket last-write-wins to all student records.

## Cloud
- Supabase Postgres for relational data, Auth for accounts, Storage only when needed.
- Row Level Security on every exposed user-data table, with separate policies for select/insert/update/delete.
- Migrations are versioned and reviewed.
- Privileged keys are server-only. Browser receives only publishable configuration.
- Guest mode remains local; account linking/migration must be explicit and tested.

## AI
- Server-side provider abstraction.
- Context retrieval is scoped to the current user and task.
- Deterministic values are calculated by application code, not guessed by a language model.
- AI outputs are suggestions with explanations; user confirms before any mutation.
- Redact unnecessary personal data and provide controls to disable AI features.

## Quality
- Unit tests for domain calculations and validation.
- Integration tests for persistence and sync.
- End-to-end tests for onboarding, habits, planning, focus, notes, revision, export/restore, and recovery.
- Manual responsive and Android PWA verification before release.
