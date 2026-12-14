# Habit OS 2.0

A mobile-first personal workspace for planning, habits, focus, knowledge and reflection.

## Product direction
Habit OS helps people understand what matters, take the next useful action, remember what they learn, recover when plans change, and gradually become more independent. It favors a calm interface and meaningful progress over feature volume or pressure.

## Current experience
- Overview: daily progress, tasks, habits and a simple daily reminder.
- Plan: create, schedule and complete tasks; create and check in on habits.
- Focus: adjustable focus timer with recorded completed sessions.
- Knowledge: capture, search and remove personal notes.
- Insights: transparent summaries based on recorded workspace data.
- AI Companion: secure server-side OpenAI integration when OPENAI_API_KEY is configured.
- Settings: appearance, JSON backup/restore, and workspace reset.

## Local development
Requirements: Node.js 20.9 or newer. Run npm install, then npm run dev. Open http://localhost:3000.

## Optional AI setup
Set OPENAI_API_KEY in the server environment. Optionally set OPENAI_MODEL (defaults to gpt-4.1-mini). Never put provider secrets in a NEXT_PUBLIC_ variable or client-side code.

## Data and sync
The current app is local-first and works without an account. Data is stored in this browser and can be exported/restored as JSON. Cloud sync is intentionally shown as not connected until an authentication and secure sync provider are configured and tested; the interface does not pretend local storage is cloud backup.

## Quality checks
Run npm run lint and npm run build.

See docs/PRODUCT_BLUEPRINT.md, docs/ARCHITECTURE.md, and docs/PROJECT_STATUS.md for product scope, technical boundaries and handoff notes.
