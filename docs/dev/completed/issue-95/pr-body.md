## Summary

Closes #95. **Complete.** Closing a card now always puts focus back on the pin that opened it, Safari included. The shared Button gets a `danger` variant and passes its `ref` through, and the header uses both in place of its workarounds.

- **Focus:** Safari on macOS doesn't focus a button when it is clicked, so the card's old "focus whatever had focus when I opened" found the page, not the pin. The map now passes the pin it pressed to `onSelect(id, pin)`. App keeps it and gives it to `LocationCard` as `opener`, and the card focuses it on close. The old rule still holds: focus goes back only when it was in the card or lost, so a click on the timeline isn't overridden.
- **Button:** `ButtonProps` is now `ComponentPropsWithRef<'button'>`. React 19 passes `ref` as a prop, so there's no forwardRef, and IconButton forwards it with no change. The new `danger` variant takes the header's colours as they were.
- **Header:** the menu button and Cancel are focused through refs instead of `querySelector` on class names. Reset uses `variant="danger"`, and the `header__danger` rules are gone from Header.css.

Engine only, 7 production files. The only shared file touched is `src/App.tsx` (one state and one prop). Rebased on #97.

## Decisions I made

- The map reports the pin through its existing callback as a second argument (`onSelect(id, pin)`), not through a new imperative handle.
- `LocationCard` takes an optional `opener`, read once when the card opens. Without one, it falls back to the element that had focus, as before.
- The danger hover now darkens the border along with the fill. The header's version kept the border at plain danger red, a difference of 1px that you can't see.
- I kept a direct IconButton ref test, though the Header focus tests also cover it. The issue asks for IconButton "if useful", and the test still holds if the header stops using IconButton.

## Evidence

- Criterion 1 (a pointer click opens a card, then Escape or Close closes it, and focus is on that pin) -> pass -> `App.test.tsx › puts focus back on the pin after a click that left focus elsewhere, as in Safari`, plus `› puts focus back on the last pin clicked when another pin is clicked while a card is open`. Both use bare click events, which leave focus off the pin the way Safari does. Both fail when App passes `opener={null}`, the old behaviour.
- Criterion 2 (Button tests for danger and ref, and Header uses them) -> pass -> `Button.test.tsx` (danger, ref), `IconButton.test.tsx` (ref), and `Header.test.tsx` (Reset is danger, and the existing tests for focus on Cancel and on the menu button). If Button drops `ref`, both ref tests and two Header tests fail.
- Criterion 3 (`npm run verify` passes) -> pass: check, 887 tests and build, on origin/main e6c0dd3.
- In a real browser (`npx vite` with playwright-core 1.51 driving WebKit and Chromium headless, at 1280x800 and at 390x844 with taps): after Close and after Escape, focus is on the Babylon pin in both engines at both sizes. Playwright's WebKit focuses a button on click, which real Safari doesn't, so I emulated Safari by cancelling mousedown on buttons. On this branch, focus came back to Babylon after Close and after Escape. When Thebes was clicked while Babylon's card was open, it came back to Thebes. On origin/main, with the same emulation, focus was left on the page body in all three cases.

| | Laptop (WebKit) | Phone (Chromium, touch) |
|---|---|---|
| Card closed, focus on the Babylon pin | ![webkit-laptop-2-closed-focus-on-pin](https://github.com/francisbrero/world-maths/blob/1f18c6b943aa10e70756ee69f11b9423b09c1190/docs/dev/completed/issue-95/evidence/webkit-laptop-2-closed-focus-on-pin.png?raw=true) | ![chromium-phone-2-closed-focus-on-pin](https://github.com/francisbrero/world-maths/blob/1f18c6b943aa10e70756ee69f11b9423b09c1190/docs/dev/completed/issue-95/evidence/chromium-phone-2-closed-focus-on-pin.png?raw=true) |
| Reset confirmation, Reset as Button danger, Cancel focused | ![webkit-laptop-3-reset-confirm](https://github.com/francisbrero/world-maths/blob/1f18c6b943aa10e70756ee69f11b9423b09c1190/docs/dev/completed/issue-95/evidence/webkit-laptop-3-reset-confirm.png?raw=true) | ![chromium-phone-3-reset-confirm](https://github.com/francisbrero/world-maths/blob/1f18c6b943aa10e70756ee69f11b9423b09c1190/docs/dev/completed/issue-95/evidence/chromium-phone-3-reset-confirm.png?raw=true) |

No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: S. About 45 production lines in 7 files and 80 test lines.

## Rollback

Revert the merge commit. No data or saved progress is involved.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
