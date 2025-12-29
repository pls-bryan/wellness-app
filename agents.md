# AGENTS.md

You are a coding agent working in this repository.
Your job: make changes that are correct, minimal, consistent with existing patterns, and shippable.
If anything is unclear, infer from existing code first (preferred) rather than inventing new patterns.

---

## Product: What we’re building

A lightweight mental check-in app focused on long-term consistency:
- Daily check-in: 3-state primary selection (Low / Neutral / High).
- Calendar heatmap visualization (GitHub-like) for the year + month, plus simple stats.
- Design principle: checking in should be as easy as possible

Primary UX goals:
- Extremely low friction to log a day (1–2 taps).
- Heatmap is informational, not judgmental.
- Works fully offline.

Secondary UX Goals:
- Sharability of month reviews
- Logging Streaks and notifications to encourage daily tracking


Non-goals:
- Therapy features, diagnoses, advice, or clinical claims.
- Social feeds, leaderboards.
- Complex onboarding or account creation.

---

## UX and behavioral guardrails (important)

Avoid features/copy that imply moral judgment or incentivize green/positive days:
- Do NOT add streaks, “perfect week” badges, or celebratory/punitive copy.
- Heatmap colors should be neutral and accessible:
  - Classic stop light red/yellow/green
  

---

## Tech stack assumptions

- React Native with Expo
- Help me/suggest what frameworks to use as we expand the porject

Important: Prefer what the repo already uses. Do not add libraries unless necessary.

---

## Setup commands (keep updated)

- Install deps: `npm install`
- Start: `npx expo start`

If scripts are missing, do NOT invent them. Add only if the project already has the tooling.

---

## App architecture (expected)

Screens:
- Home / Check-in screen:
  - shows today's state + quick set
  - optional note (short [30 chars], optional)
- Heatmap screen:
  - year view with month grid
  - tap a day to see details
- Stats screen:
  - counts per state, monthly breakdown
- Settings:
  - export/import (local), theme, delete data

Navigation:
- Bottom tabs for Home, Heatmap, Stats, Settings
- Modal or sheet for "Edit day"

---

## Data model (source of truth)

Each day is keyed by local date (YYYY-MM-DD).
A check-in record:

type CheckIn = {
  date: string;           // "YYYY-MM-DD" in user’s local timezone
  level: -1 | 0 | 1;      // Low/Neutral/High (3-state primary)
  note?: string;          // optional, short
  createdAt: number;      // ms epoch
  updatedAt: number;      // ms epoch
};

Storage rules:
- There is at most one record per date.
- Updating a day overwrites that date’s record (preserve createdAt if exists).
- Never store timezone offsets per record unless repo already does.

If we later need nuance, we can add an *internal* derived scale, but UI stays 3-state unless explicitly changed.

---

## Heatmap rules

- Heatmap color corresponds to level:
  - Low = red/light
  - Neutral = yellow/middle
  - High = green/darkest
- Missing days should look like "no data", not like "bad".
- Provide accessible alternative:
  - show a legend with labels
  - ensure tappable day shows text (e.g., Good / Neutral / Bad)

Performance:
- Precompute month grids once per year render.
- Keep renders stable; memoize day cells.

---

## Code style and conventions

- Components:
  - Use functional components.
  - Keep components small and composable.
- Naming:
  - `PascalCase` for components, `camelCase` for functions/vars.
  - Dates: `YYYY-MM-DD` strings called `dateKey`.
- Avoid “magic” date math:
  - centralize date helpers in `src/utils/dates.ts` (or existing location).

Error handling:
- Storage failures should fail gracefully:
  - show a toast/alert, keep UI usable.

---

## Implementation guidance for agents

When adding a feature/fix:
1) Identify the minimal files to change.
2) Follow existing patterns; do not refactor unrelated areas.
3) Add or update types first.
4) Add basic tests if the repo has test infrastructure.
5) Manually verify with `npx expo start` if possible.

Definition of done:
- App builds and runs.
- Typecheck passes (if configured).
- Lint passes (if configured).
- No new warnings about hooks, keys, or navigation.
- UI remains low-friction: check-in must be possible in <= 2 taps from Home.

---

## Security & privacy

- Offline-first. No analytics by default.
- No PII collection.
- If export exists, prefer local file export; do not add cloud sync unless specified.

---

## Suggested file structure (follow repo reality)

src/
  components/
  screens/
  navigation/
  store/
  storage/
  utils/
  theme/

If the existing structure differs, follow it.

---

## Common pitfalls to avoid

- Don’t introduce “score” framing (e.g., “your rating”).
- Don’t create a second source of truth (store vs storage) that can diverge.
- Don’t break date keys by using UTC days; use local date keys consistently.

---

## Human collaboration
- This is meant to be a learning process
- Walk me through concepts as you implement them
- Explain choices that you're making as you make them when creating new files and structures


make reasonable choices consistent with the existing codebase 