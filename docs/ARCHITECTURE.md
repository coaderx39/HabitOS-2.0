# Habit OS 2.0 — Architecture

## Application
- Next.js App Router with React and TypeScript.
- Responsive client workspace in app/components/HabitOSApp.tsx.
- Design tokens and responsive layout in app/globals.css.
- PWA manifest via app/manifest.ts; service worker at public/sw.js.

## Data model
The current local workspace stores:
- tasks: title, due date, priority and completion state.
- habits: name, description and date-keyed completion logs.
- notes: title, body, tag and update date.
- sessions: completed focus minutes and date.

The browser storage key is versioned (habitos-2-workspace-v1). JSON export/restore provides a portable backup. Malformed local data is handled without blocking app startup.

## Offline behavior
The service worker caches the application shell and same-origin static assets. Core interactions use local browser storage and do not require network access. A first successful visit is needed before the app shell can be available offline.

## AI boundary
app/api/companion/route.ts calls the OpenAI API from the server only. Configure OPENAI_API_KEY and optionally OPENAI_MODEL in the deployment environment. The browser never receives the secret. If no key is configured, the app reports that the provider is unavailable and preserves the rest of the workspace.

AI receives a compact summary of current tasks, habits and focus time. It must not invent metrics. The application computes displayed numbers itself.

## Cloud sync boundary
Cloud sync is not active in this build. The app clearly labels this state and offers export/restore. Before enabling sync, choose an authentication/database provider, define user ownership and row-level access rules, add conflict resolution and deletion semantics, then test multi-device and offline-reconnect cases. Do not expose service-role credentials to the client.

## Security and reliability
- Validate AI request shape and constrain message history.
- Keep provider secrets server-side.
- Treat imported JSON as untrusted and validate its required collections.
- Use deterministic calculations for insights.
- Respect reduced-motion preferences and keyboard focus.
- Never describe local storage as cloud backup.
