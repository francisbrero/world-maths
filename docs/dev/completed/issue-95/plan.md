# Plan: issue #95, Safari focus after closing a card, Button danger variant and ref

Short plan (CLAUDE.md: keep plans short; under 200 lines, plan review skipped).

## Steps
1. **Button:** `ButtonProps` built on `ComponentPropsWithRef<'button'>` (React 19 passes `ref` as a prop, so no forwardRef), and a `danger` variant in Button.css with the colours the header used. IconButton spreads its props into Button, so it forwards the ref too.
2. **Header:** refs on the menu button and Cancel instead of `querySelector` on class names; Reset uses `variant="danger"`; drop `.header__danger` from Header.css.
3. **Focus:** WorldMap's `onSelect` also passes the pin pressed. App keeps it and hands it to LocationCard as `opener`. LocationCard returns focus to `opener` on close (the old `document.activeElement` stays as the fallback), still only when focus was in the card or lost.
4. **Tests:** App test with bare click events (no focus, as Safari) for Close and Escape, and a second pin clicked while a card is open; WorldMap onSelect args; Button danger and ref; IconButton ref; Header Reset is danger.
5. Check in WebKit and Chromium at 1280x800 and 390x844, `npm run verify`, review, PR.

## Scope check
- Engine only. No content, no map labels, no registry or types changes.
