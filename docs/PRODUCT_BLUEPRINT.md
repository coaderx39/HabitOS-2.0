# Habit OS 2.0 — Product Blueprint

## Product promise
Help people understand what matters, take the next useful action, remember what they learn, recover when plans change, and gradually become independent of the app.

## Locked product decisions
- Audience: everyone, with special attention to students.
- Platform: mobile-first installable PWA with a strong desktop experience.
- AI: deeply integrated AI, with an optional AI Companion.
- Data: cloud sync plus reliable offline functionality as the target architecture.
- Gamification: minimal and meaningful.
- Design: premium, minimal, modern and calm.

## Core destinations
1. Overview — today's progress, the next actions, habit check-ins and a calm daily reset.
2. Plan — tasks, due dates, priorities and repeatable habits.
3. Focus — a distraction-light timer and a record of completed focus sessions.
4. Knowledge — capture, search and revisit useful notes.
5. Insights — transparent summaries derived from actual recorded activity.
6. AI Companion — help with planning, breaking down work and reflection, using workspace context with clear provider configuration.
7. Settings — appearance, data export/import, and workspace controls.

## Product rules
- Every feature must solve a real user problem; do not add features for novelty.
- A realistic plan is better than a packed plan.
- No shame-based streaks, punitive reminders, or misleading scores.
- Numeric insights come from deterministic application calculations, never AI guesses.
- AI suggests and explains; it does not fabricate user activity.
- Empty states should explain the next useful action.
- Core workspace actions should remain available offline.
- Users can export and restore their data.

## Explicitly out of scope
- 1v1 PvP, leaderboards and social competition.
- Two-Box system and complicated dispatcher workflows.
- Loot loops, manipulative reward economies and excessive gamification.
- Multiple overlapping AI bots that duplicate one another.
- Decorative effects that reduce clarity or performance.

## Current implementation scope
The initial complete foundation covers the six core destinations, settings, local-first persistence, focus-session tracking, data portability, PWA shell caching, and an optional server-side AI route. Authentication and cloud sync require a selected provider and credentials; they must be added as a tested integration rather than simulated.
