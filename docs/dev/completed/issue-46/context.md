# Issue #46 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-46-card-story-challenge from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- The card always opens on the story, done cards too; a done card's button reads "See the challenge". decided by: default (issue: "the story step shows first")
- Wide screens: the page gets a right margin the width of the panel, so the whole map stays visible and clickable beside it. No backdrop. Phones: a bottom sheet over a dimmed map; tapping the dimmed map closes it. decided by: default (issue: "the map stays visible and usable beside it")
- Panel width clamp(360px, 40vw, 520px); breakpoint 720px. decided by: default
- Answer tiles get letters A to D (decorative, hidden from screen readers) and a cross or tick when marked. decided by: default
- Two columns only when every option is 16 characters or fewer and the panel content is 400px or wider on a 720px or wider screen; longer options stack. 135 of 1,160 options are over 30 characters. decided by: default (issue asks for 2 columns on wide screens; long options are unreadable at half of a 450px panel)
- After two wrong tries the right answer is still not revealed (unchanged flow: a failed question can come back after the card restarts). decided by: default
- The explanation (already in the content type, never shown before) appears after the right answer. decided by: issue
- After a pick, focus moves to the next enabled option (wrong) or to the footer action (failed, right), and the feedback scrolls into view. decided by: review round 1
- Key fact: rendered upright in Fraunces at --text-xl with an accent rule; the self-hosted Fraunces has no italic, and font-synthesis is off. decided by: default
- Rebased on #45 (Button, Chip, IconButton used for the close button, back link, footer actions and chips) and on #47 (Header).

PR: https://github.com/francisbrero/world-maths/pull/54

## Gates

Gate 1: not asked (background session); requirements taken as written, size M
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none (soft: #45, merged before push). Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, short plan; CLAUDE.md keeps plans short.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: false
- [major] 2-column grid on phone-width sheets via the container query → fixed in 11f5cdf: also needs a 720px viewport
- [major] Safari does not focus a button on click, so focus return has no opener → declined: keyboard users (who need focus return) do focus the pin in Safari; REVIEW.md skips edge-case browsers. Listed as a follow-up.
- [major] no evidence that new tests fail on breakage → answered: mutations run, see Test Evidence
- [major] Escape-on-challenge and initial-focus asserted in both App and LocationCard tests → fixed in 11f5cdf: kept the App-level checks
- [minor] a picked tile is disabled while focused, so keyboard focus falls to the page → fixed in 11f5cdf, with a test
Converged at: 11f5cdf (fixes are small and each has a test; no second round)

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- Rebased again on origin/main 1fea58d (#48 map look and level-complete panel, #53): clean, npm run verify pass, 192 tests; screenshots re-shot.
- npm run verify at 11f5cdf after rebasing on origin/main 7d5ab70 (#45 and #47 merged): pass, 186 tests.
- Mutations, each seen failing: focus not restored on close (App focus test fails); Escape listener removed (LocationCard Escape test and App focus test fail); card opens on the challenge (14 LocationCard tests fail); keyFact length check removed (validate "key fact too long" fails); focus not moved after a pick (2 LocationCard tests fail).

## Story Evidence

- `npx vite`, playwright-core driving local Chrome headless at 1280x800 and 390x844 (phone as a touch device), Ancient level, Babylon: story, challenge, wrong answer with hint, accomplished. evidence/{laptop,phone}-{1-story,2-challenge,3-wrong-hint,4-accomplished}.png
- The story shots carry a key fact added to the Babylon card locally for the screenshot only; no key fact content ships in this PR.
- After "Back to the map", focus is on the Babylon pin at both sizes (document.activeElement aria-label "Babylon (done)").
- Checked at 820x700: the 360px panel stacks options; Jiankang's "3.1415926 and 3.1415927" options get one row each.

## Docs Impact

- docs/content.md: keyFact field.
- storyline.md: N/A, #45 recorded the card layout decision.

## Size

Measured: M, prod about 280 lines (LocationCard.tsx +200/-52, LocationCard.css +391/-25 of CSS, App 20, validate/types 13), tests 140. source: numstat
