---
description: Verify the current milestone against the PRD, build, viewports, security and accessibility, then write a report and stop.
---

# /check-milestone

Run this at the end of every milestone, before reporting to the user. Do not skip steps. If a step cannot be performed, say so explicitly instead of marking it as passed.

Ask the user which milestone is being checked if it is not obvious from the conversation.

## Step 1: Build and static checks

1. Run `npm install` if dependencies changed.
2. Run `npm run build`. It must finish with no errors.
3. Run `npm run lint` if a lint script exists. Fix issues you introduced.
4. Search the codebase and report the result of each check:
   - `grep -rn "service_role\|SERVICE_ROLE" .` returns nothing relevant (excluding docs that mention the rule).
   - `grep -rn "100vh" src` returns nothing.
   - `grep -rn "dangerouslySetInnerHTML" src` returns nothing.
   - `grep -rn "\.select(" src/lib` shows no `.select()` chained after an `.insert()`.
   - `grep -rn "localStorage" src` only appears in `src/lib/storage.js` and only for `lbj:stage` and `lbj:sessionId`.
   - No hardcoded user-facing strings in `src/components` (spot check at least 5 files; copy must come from `content.js`).

## Step 2: Run and look at it

1. Start the dev server (`npm run dev`).
2. Open the app at **390 by 844** and at **1280 by 800**.
3. Walk through every screen that exists in this milestone. For each, confirm:
   - Layout is not clipped or overflowing horizontally.
   - Text is readable and uses the correct fonts and colors.
   - Buttons are at least 44px tall and reachable by thumb on mobile.
   - Transitions run and do not block buttons.
4. Capture a screenshot of each screen at both sizes if the tooling allows it. Otherwise describe what you saw.
5. Emulate reduced motion (`prefers-reduced-motion: reduce`) and confirm animated screens still work with simplified motion.
6. Use keyboard only (Tab, Enter, Space, Escape) and confirm all interactive elements are reachable with a visible focus style.

## Step 3: Milestone-specific acceptance checks

Use the list for the milestone being checked. Mark each as PASS, FAIL or NOT TESTED.

### Milestone 1: Foundation
- [ ] All 8 placeholder screens can be visited in order with Next, and back where allowed.
- [ ] Progress dots reflect the current stage; turning `features.curiosity` off removes stage 6 from navigation and dots.
- [ ] Fonts load (Playfair, Nunito Sans, Caveat) with fallbacks.
- [ ] Tokens from `design-and-ux.md` are in `tokens.css`.
- [ ] No react-router, Tailwind or unapproved dependency.

### Milestone 2: Core interaction
- [ ] Welcome: tap cat wakes it, button appears; button also appears after 6 seconds without a tap; pulsing bubble appears after 2 to 3 seconds.
- [ ] Mood: each option shows its own reply; Continue appears after selection; transparency line visible.
- [ ] HiddenCat: wrong tap never freezes the game; messages vary; hint after 3 misses; sparkle after 6 misses; correct tap works at 390px and 1280px (use the `hidden-cat-hotspot` skill); only one cat is visible in the scene.
- [ ] Gift: tapping the box and tapping the "Open the Gift" button both open it.

### Milestone 3: Personal content
- [ ] Scrapbook: swipe works on touch; Prev/Next buttons work; two-page spread at 900px and above; polaroid lightbox opens and closes (tap outside, close button, Escape); sticky notes flip or open; closing page shows message and signature; all content comes from `content.js`.
- [ ] Curiosity: answer works; Skip works; neutral reply; feature flag works.
- [ ] Guestbook: nickname optional; message required; character counter; validation messages; honeypot; success state replaces the form; error path keeps the text; no list of messages anywhere.

### Milestone 4: Backend
- [ ] Run the `supabase-rls-check` skill and attach its result.
- [ ] Session is created on "Let's Start"; progress RPC is called once per stage change.
- [ ] Stage 2 and stage 6 answers appear in `birthday_responses` (user confirms in the Dashboard).
- [ ] Guestbook message appears in `guestbook_entries` (user confirms).
- [ ] With the network disabled: journey continues; guestbook shows an error and keeps the typed text.
- [ ] Refresh in the middle of the journey resumes at the saved stage.
- [ ] Replay creates a new session with `is_replay = true` and does not re-save answers.

### Milestone 5: Finalization
- [ ] Finale sequence runs in order; blow-out interaction works by tap and by hold; confetti only after the candle is out.
- [ ] Reduced motion variant of the finale works.
- [ ] Replay returns to stage 1 and clears saved progress.
- [ ] Music starts only after the first tap, loops, and the mute toggle works and is visible.
- [ ] `noindex` meta and `robots.txt` present; OG image and title set.
- [ ] Notification Edge Function exists, secrets are not in the repo.
- [ ] Production build previewed (`npm run preview`) and tested on a phone width; in-app browser test noted as done or pending (user must do this).

## Step 4: Report, then stop

Write the report in this exact structure:

```
## Milestone <N> report

### Built
- ...

### Verified (with evidence)
- Build: pass/fail
- 390x844: ...
- 1280x800: ...
- Reduced motion: ...
- Keyboard: ...
- Security greps: ...

### Acceptance checklist
- <item>: PASS / FAIL / NOT TESTED (reason)

### Not done or deviations from the PRD
- ...

### Things only the user can verify
- (for example: real phone, WhatsApp in-app browser, Supabase Dashboard rows)

### Questions
- ...
```

After the report, **stop**. Do not begin the next milestone. Wait for the user's instruction.
