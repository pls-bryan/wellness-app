# AGENTS.md

You are a coding agent working in this repository.
Your job: make changes that are correct, minimal, consistent with existing patterns, and shippable.
If anything is unclear, infer from existing code first (preferred) rather than inventing new patterns.

**Repo:** https://github.com/pls-bryan/wellness-app.git

---

## Product: What we're building

**Stoplife** — A lightweight mental check-in app focused on long-term consistency:
- Daily check-in: 3-state primary selection (Low / Neutral / High)
- Traffic light UI metaphor (red/yellow/green stacked circles)
- Calendar heatmap visualization (GitHub-like) for the year
- Simple stats with monthly breakdowns
- Design principle: checking in should be as easy as possible

Primary UX goals:
- Extremely low friction to log a day (1–2 taps)
- Heatmap is informational, not judgmental
- Works fully offline

Secondary UX Goals:
- Sharability of month reviews
- Notifications to encourage daily tracking

Non-goals:
- Therapy features, diagnoses, advice, or clinical claims
- Social feeds, leaderboards
- Complex onboarding or account creation

---

## Current State (MVP Complete)

### What's Built ✅
- **Home screen**: Traffic light mood selector with color wash animation on selection
- **Heatmap screen**: Year view with tappable days, modal for viewing/editing past days
- **Stats screen**: Counts per mood state, monthly breakdown charts
- **Settings screen**: Theme toggle (light/dark/auto), clear all data, reset onboarding (dev)
- **Onboarding**: Popup modal overlay (3 slides) on first launch
- **Notifications**: Push notification triggers on first mood log
- **Navigation**: Swipeable bottom tabs (MaterialTopTabs positioned at bottom)
- **Theming**: Light/dark/auto with AsyncStorage persistence

### What's Pending 🚧
- Full notification cycle (daily reminders at configurable times)
- Export/import functionality
- Month review sharing

---

## Tech Stack

- **Framework**: React Native with Expo (expo-router for navigation)
- **Language**: TypeScript
- **Storage**: AsyncStorage (offline-first)
- **Animation**: react-native-reanimated
- **UI Libraries**:
  - expo-linear-gradient (gradients, color wash)
  - expo-haptics (tactile feedback)
  - expo-notifications (push notifications)
  - react-native-pager-view (onboarding slides)
  - @react-navigation/material-top-tabs (swipeable tabs)

Important: Prefer what the repo already uses. Do not add libraries unless necessary.

---

## Setup Commands

```bash
npm install        # Install dependencies
npx expo start     # Start dev server
```

---

## File Structure (Actual)

```
app/
  _layout.tsx              # Root layout, theme provider, onboarding overlay
  modal.tsx                # Generic modal screen
  (tabs)/
    _layout.tsx            # Tab navigation (swipeable MaterialTopTabs)
    index.tsx              # Home: mood selector + color wash animation
    heatmap.tsx            # Calendar heatmap view
    stats.tsx              # Statistics and breakdowns
    settings.tsx           # Theme, clear data, reset onboarding

components/
  onboarding.tsx           # Popup modal onboarding (3 slides)
  mood-selector.tsx        # Traffic light mood buttons
  heatmap-grid.tsx         # Year/month grid component
  heatmap-day.tsx          # Individual day cell
  heatmap-legend.tsx       # Color legend (currently unused)
  day-detail-modal.tsx     # Modal for viewing/editing a day
  stats-bar.tsx            # Bar chart for stats
  year-picker-inline.tsx   # Year selector
  themed-text.tsx          # Theme-aware text
  themed-view.tsx          # Theme-aware view

contexts/
  theme-context.tsx        # Light/dark/auto theme management

storage/
  check-ins.ts             # CRUD operations for mood data
  onboarding.ts            # Onboarding + first-mood flags

utils/
  dates.ts                 # Date formatting and helpers
  notifications.ts         # Push notification helpers

constants/
  theme.ts                 # Colors, MoodColors

types/
  check-in.ts              # CheckIn type definition

assets/images/
  stoplife_icon.png        # App icon (used in onboarding + app icon)
  stoplife_icon_tab*.png   # Tab bar icon (with @2x, @3x variants)
```

---

## Data Model

Each day is keyed by local date (YYYY-MM-DD).

```typescript
type CheckIn = {
  date: string;           // "YYYY-MM-DD" in user's local timezone
  level: -1 | 0 | 1;      // Low/Neutral/High (3-state)
  note?: string;          // optional, short
  createdAt: number;      // ms epoch
  updatedAt: number;      // ms epoch
};
```

Storage rules:
- At most one record per date
- Updating a day overwrites that date's record (preserve createdAt if exists)
- Never store timezone offsets per record

---

## Design Decisions Made

### Visual Design
- **Traffic light metaphor**: Three vertically stacked circles (red top, yellow middle, green bottom)
- **Color wash animation**: Full-screen color sweep on mood selection (top-to-bottom with gradient fades)
- **Date display**: Top-right corner, month stacked over day number
- **Tab bar**: Icons only (no labels), 48px dynamic size, swipeable navigation
- **Onboarding**: Popup modal overlay so users see main UI behind it

### Colors (MoodColors in constants/theme.ts)
- Low: `#e57373` (red)
- Neutral: `#ffd54f` (yellow)
- High: `#81c784` (green)
- Empty: `#d0d0d0` / `#3a3a3a` (light/dark)

### Tracker Day States (applies to all trackers: week tracker, year grid, heatmap)
- **Tracked day**: Mood color (red/yellow/green)
- **Past untracked day**: White/black (missed day - `#ffffff` dark / `#1a1a1a` light)
- **Future day**: Gray (hasn't happened yet - uses empty color)
- **Today**: Same rules as past days, plus optional highlight ring

### Theme
- Default: `auto` (follows system)
- Persisted to AsyncStorage
- Three options: light, dark, auto

---

## UX Guardrails (Important)

Avoid features/copy that imply moral judgment or incentivize green/positive days:
- Do NOT add "perfect week" badges or celebratory/punitive copy
- Heatmap colors should be neutral and accessible
- Missing days should look like "no data", not like "bad"
- No "score" framing (e.g., "your rating")

---

## Code Conventions

- **Components**: Functional components, small and composable
- **Naming**: `PascalCase` for components, `camelCase` for functions/vars
- **Date keys**: Always `YYYY-MM-DD` strings, always local timezone
- **Date helpers**: Centralized in `utils/dates.ts`
- **Responsive sizing**: Use `useWindowDimensions` for dynamic scaling

Error handling:
- Storage failures should fail gracefully (show alert, keep UI usable)

---

## Implementation Guidance

When adding a feature/fix:
1. Identify the minimal files to change
2. Follow existing patterns; do not refactor unrelated areas
3. Add or update types first
4. Manually verify with `npx expo start`

Definition of done:
- App builds and runs
- Typecheck passes
- Lint passes
- No new warnings about hooks, keys, or navigation
- UI remains low-friction: check-in possible in ≤2 taps from Home

---

## Common Pitfalls to Avoid

- Don't introduce "score" framing
- Don't create a second source of truth (store vs storage)
- Don't break date keys by using UTC days; use local date keys consistently
- Don't add unnecessary libraries

---

## Security & Privacy

- Offline-first, no analytics by default
- No PII collection
- Local file export only (no cloud sync unless specified)

---

## Human Collaboration

- This is meant to be a learning process
- Walk through concepts as you implement them
- Explain choices when creating new files and structures
- Make reasonable choices consistent with the existing codebase
