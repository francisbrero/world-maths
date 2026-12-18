# Plan — issue #5: Two levels: completing one unlocks the next, progress saved

## Summary
Add a second placeholder level (Babylon). Add `src/engine/progress.ts`: a pure progress model (accomplished locations per level, the level the player is on), the unlock rule, and load/save/clear against localStorage. App plays the current level, shows "Next level" in the completion banner when a next level exists, saves progress on every change, and has a "Reset progress" button.

## Scope check
- Engine never names content (REVIEW.md failure 1): progress.ts works on level and geography ids only; the storage key is an app key, not content.
- The play loop must keep working (failure 2): V0 tests in src/App.test.tsx stay and must pass.
- Progress must survive reload (failure 5).
- Out of scope: map changing per level (#6), timeline / going back to completed levels (#7), V2 two-tries.

## Stories
- Story 1 (player): level 2 can't be played until level 1 is complete; "Next level" moves on.
- Story 2 (player): a reload keeps the level and the done locations.
- Story 3 (demo-giver): "Reset progress" returns to level 1 with nothing done.

## Reuse scan
- `src/engine/loadLevels.ts` `levels` sorted by `order` → reuse: index in this array is play order.
- `src/App.tsx` openId / doneIds state, banner, overlay → extend: doneIds now comes from progress for the current level.
- `WorldMap` `doneIds` prop, `LocationCard` `accomplished` prop → reuse unchanged.
- `01-placeholder.json` → copy for level 2 with a new id, order, location.

## Smallest change
Not built: a level picker or locked-level list (#7), base-map change (#6), schema versioning/migration of the stored value (malformed or unknown data falls back to empty progress), a confirm dialog on reset, storing completed levels separately (derived from done locations).

## Mirror sites
- src/App.tsx:10 — `git grep -n -w doneIds -- src/App.tsx` → Phase 2 (all reads/writes of doneIds move to progress)
- src/App.test.tsx:7 — `git grep -n -F 'levels[0]' -- src` → Phase 2 (tests must clear localStorage between cases)

## Stale words
- levels[0] — `git grep -n -F 'levels[0]' -- src/App.tsx` (App no longer hard-wires the first level)

## Size estimate
- Phase 1: src/engine/progress.ts ~65 lines, src/content/levels/02-placeholder.json ~38 lines → ~103, 2 files
- Phase 2: src/App.tsx ~+45/-10, src/App.css ~+15 → ~70, 2 files
- Total ~175 prod lines, 4 files → M (P1 bucket M)

## Phase 1
Files: `src/engine/progress.ts` (new), `src/engine/progress.test.ts` (new), `src/content/levels/02-placeholder.json` (new).
Steps:
1. `progress.ts`:
   - `export interface Progress { levelId: string | null; done: Record<string, string[]> }` — `done` maps level id → accomplished geography ids (geography ids are unique only within a level, docs/content.md). `levelId` is the level the player is on.
   - `export const emptyProgress: Progress`.
   - `isLevelComplete(level: Level, progress): boolean` — every geography id in `progress.done[level.id]`.
   - `isLevelUnlocked(levels: Level[], index: number, progress): boolean` — every level before `index` is complete.
   - `currentLevelIndex(levels, progress): number` — index of `progress.levelId` when it exists and is unlocked, else 0.
   - `markDone(progress, levelId, geographyId): Progress` — new object; no duplicate ids.
   - `moveToLevel(levels, progress, index): Progress` — sets `levelId` only when that level is unlocked; otherwise returns progress unchanged.
   - `loadProgress(storage: Storage = localStorage): Progress` — reads key `world-maths.progress`; missing, unparsable or wrong-shaped → `emptyProgress`.
   - `saveProgress(progress, storage = localStorage)`, `clearProgress(storage = localStorage)`.
2. `02-placeholder.json`: copy of 01 with id `placeholder-2`, order 2, title "Placeholder level 2", geography id `babylon`, name "Babylon", lat 32.5364, lon 44.4209; same lorem card and strawberry question (id `strawberry-rs`).
Tests (`src/engine/progress.test.ts`, synthetic two-level fixture built in the test, no content import):
- "level 2 is locked until every location in level 1 is done" — table: no progress → index 1 locked; level 1 partly done → locked; level 1 done → unlocked; index 0 always unlocked.
- "moveToLevel refuses a locked level and moves to an unlocked one".
- "currentLevelIndex falls back to the first level for an unknown or locked saved level".
- "progress survives a save and load" — save then load from a fresh read of the same Storage (jsdom localStorage) → deep-equal.
- "loadProgress returns empty progress for missing, malformed or wrong-shaped data" — table: nothing stored, `"not json"`, `{"done": 3}`.
- "clearProgress removes saved progress" — save, clear, load → emptyProgress.
Verify: `gate-pass.sh … run --tail 40 -- npx vitest run src/engine/progress.test.ts src/content` (levels.test.ts validates the new JSON).
Estimated prod lines: ~103.

## Phase 2
Files: `src/App.tsx`, `src/App.css`, `src/App.test.tsx`.
Steps:
1. App state: `const [progress, setProgress] = useState(loadProgress)`; `useEffect(() => saveProgress(progress), [progress])`.
2. `index = currentLevelIndex(levels, progress)`, `level = levels[index]`, `doneIds = progress.done[level.id] ?? []`, `levelDone = isLevelComplete(level, progress)`.
3. onComplete → `setProgress(p => markDone(p, level.id, id))`.
4. Banner (existing role="alert", "Level complete! You finished <title>.") gains a "Next level" button when `levels[index + 1]` exists; click → close card, `setProgress(p => moveToLevel(levels, p, index + 1))`. On the last level the banner adds "You finished every level." and no button.
5. A "Reset progress" button in the header: `clearProgress()`, `setProgress(emptyProgress)`, close any open card. (The effect then saves empty progress; equivalent to cleared.)
6. CSS: banner button and reset button styles.
Tests (`src/App.test.tsx`; `afterEach` clears localStorage; reads levels from content like the existing tests):
- Keep the three V0 tests (they run on `levels[0]`).
- "plays level 1 then moves to level 2 with Next level" — level 2's pin is absent before; complete level 1; click Next level; heading is levels[1].title and its pin shows. (Story 1)
- "restores the level and done locations after a reload" — complete level 1's location, unmount, render App again → level 1 pin "(done)" and banner; Next level, unmount, render again → levels[1] heading. (Story 2)
- "Reset progress returns to level 1 with nothing done" — complete level 1, Next level, Reset → levels[0] heading, pin not done, no banner; render again after unmount → still level 1 clean. (Story 3)
Verify: `gate-pass.sh … run --row test --tail 40`, then `run --row check`.
Last step: run the Stale words and Mirror sites greps; fix hits.
Estimated prod lines: ~70.

## Gates & tests
- Tests per story:
  - Story 1 → progress.test.ts "level 2 is locked…" (unit, the rule) + App.test.tsx "plays level 1 then moves to level 2" (integration). Failure case: level 1 partly done stays locked.
  - Story 2 → progress.test.ts "progress survives a save and load" + App.test.tsx "restores … after a reload" (remount = reload in jsdom). Failure case: malformed stored data → empty progress, no crash.
  - Story 3 → App.test.tsx "Reset progress returns to level 1…"; progress.test.ts "clearProgress removes saved progress".
  - "npm run verify passes" → pre-PR gate.
- Test budget:
  - Reused guards: src/App.test.tsx::"plays the V0 loop…", ::"reopens a done card as accomplished", src/content/levels/levels.test.ts::"%s is a valid level" (covers 02-placeholder.json).
  - Removed tests: none.
  - Net new tests: Story 1: 2 (+1 moveToLevel, +1 currentLevelIndex fallback); Story 2: 3 (save/load, malformed table, App reload); Story 3: 2. Story 1 has 4 because the unlock rule has two entry points (current index on load, moving on); both are the lock criterion.
- Gates expected: npm run check (tsc + oxlint), npm test, vite build (npm run verify). No CI (Required CI checks: none). No manifests.
- Quality-ratchet risks: none (no size limits configured).
- Docs to update: storyline.md — N/A, decision 3 already says progress in localStorage from V1. docs/content.md — N/A, level format unchanged. AGENTS.md — N/A.

## Story evidence
Local recipe: `npm run dev` in the worktree, drive local Chrome headless with Playwright (as #4 did), screenshots into the state folder's evidence/:
- Story 1: complete Alexandria, banner shows "Next level", click it → "Placeholder level 2" with Babylon pin.
- Story 2: after completing Alexandria, reload → pin still "(done)"; after Next level, reload → still level 2.
- Story 3: Reset progress → level 1, Alexandria not done; reload → still clean.
Collected in Phase 2.

## Live-run prerequisites
- dev server — ok: `npm run dev` (vite, port 5173; no login)
- headless browser — probed in P3: Playwright + local Google Chrome as in #4; if unavailable, evidence falls back to the jsdom App tests and the gap is stated.

## Measured queries
N/A: no database.

## Risk paths
none (profile Risk paths: none).

## Edge cases
- Error: localStorage throws (private mode quota) — N/A below the review bar (edge-case browsers); load falls back to empty on parse errors only.
- Empty: no saved progress → level 1, nothing done.
- Saved level id no longer exists or is locked (content changed) → first level.
- Saved done ids for removed geographies → ignored by isLevelComplete (it checks the level's geographies).
- Last level complete → banner without Next level.
- Permission, pagination, concurrency: N/A (single local player).

## Decisions
- product:
  - Three stories added to the issue — decided by: user
  - Size M — decided by: user
  - "Next level" button in the completion banner (no instant auto-jump) — decided by: default
  - No level picker or locked list in the UI; lock is the engine rule (#7 owns the timeline) — decided by: default
  - Last level complete: banner says every level is done, no Next button — decided by: default
  - Level 2: Babylon, same lorem card and strawberry question — decided by: default
  - Reset is a plain button, no confirm — decided by: default
- architecture: none (storyline decision 3 already places progress in localStorage).
- technical:
  - One module `src/engine/progress.ts` holding the pure progress model, the unlock rule and localStorage load/save/clear; stored shape `{levelId, done: {levelId: geographyIds[]}}`, completed levels derived; malformed data → empty progress — second reviewer: external (consult AGREE, position A)
