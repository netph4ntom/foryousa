# Rule: Design and UX

Applies to every UI task. Product behavior is defined in `docs/PRD.md`; this file defines how it must look and feel.

## 1. Visual direction

Minimalist, cute, hand-drawn, warm and friendly. Personal but **not** overly romantic. Soft shadows, rounded corners, generous spacing. Avoid harsh black, neon, dense layouts, or corporate-looking components.

## 2. Tokens (`src/styles/tokens.css`)

```css
:root {
  --cream: #F7F3EB;
  --beige: #E8D9CE;
  --rose: #D9A9A0;
  --rose-strong: #A9645A;   /* primary button background */
  --sage: #777C69;
  --brown: #594638;         /* main text */

  --font-heading: "Playfair Display", Georgia, serif;
  --font-body: "Nunito Sans", system-ui, sans-serif;
  --font-hand: "Caveat", "Comic Sans MS", cursive;

  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 24px;
  --shadow-soft: 0 6px 20px rgba(89, 70, 56, 0.12);

  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-5: 24px; --space-6: 32px;

  --tap-min: 44px;
  --column-max: 430px;
}

html, body, #root { height: 100%; }
body {
  margin: 0;
  background: var(--cream);
  color: var(--brown);
  font-family: var(--font-body);
  font-size: 16px;
  line-height: 1.5;
}
.app-viewport { min-height: 100dvh; padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
.column { width: 100%; max-width: var(--column-max); margin-inline: auto; }
```

## 3. Contrast

- Normal text must have at least **4.5:1** contrast against its background.
- Primary buttons: `--rose-strong` background, white text. Secondary buttons: transparent or `--beige` background, `--brown` text, `--rose-strong` border.
- Placeholder and small helper text: `--brown` at opacity 0.7 or higher, never lighter.
- Do not rely on color alone to show state (selected option, error). Add an icon, border or text.

## 4. Typography

- Headings: Playfair Display, 600 weight.
- Body: Nunito Sans 16px minimum.
- Handwriting (Caveat) only for sticky notes, polaroid captions, small cat speech accents. Never for long paragraphs; the scrapbook closing message uses Caveat at 22px or larger with generous line height, or Nunito if it is long.
- Inputs: 16px minimum.

## 5. Layout

- Mobile-first. Design at 390 px width first, then enhance.
- Content column is centered with max-width 430px on tablets and desktops. Decorative background may fill the full viewport.
- Scrapbook switches to a two-page spread at `min-width: 900px`.
- Use `dvh`. Never `100vh`.
- Keep primary buttons within thumb reach (bottom area) and at least 44px high, full width up to 320px.
- Do not draw browser window chrome (traffic-light dots) from the mockup.

## 6. Motion (Motion library)

- Screen transition: fade plus small vertical slide, 300 to 500 ms, ease out.
- The cat is allowed to idle (breathing or blinking) but must not block taps.
- Buttons: subtle scale 0.97 on press.
- **Reduced motion:** when `prefers-reduced-motion: reduce`, remove sliding, walking, confetti and looping motion. Use opacity fades or instant state swaps. Provide a `useReducedMotion` hook and use it in every animated component.

## 7. Screen behavior cheat sheet

Full details are in the PRD. These are the behaviors that are easiest to get wrong.

**Welcome**
- Cat starts asleep. After 2 to 3 seconds without interaction, a pulsing bubble "Zzz... tap me?" appears.
- Tap cat: waking animation, then the "Let's Start" button fades in.
- Fallback: if 6 seconds pass with no tap, show the button anyway.
- Tapping "Let's Start" is the first user gesture; start music here (if enabled) and create the session.

**Mood**
- Four options, single select. Selecting shows the cat's reply for that option (from `content.js`) and reveals Continue.
- One line under the question: "Only I can read your answers."

**Hidden Cat**
- Scene is a container with a fixed aspect ratio; hotspots are positioned in percent (see `hidden-cat-hotspot` skill).
- Exactly **one** cat is hidden. No other cat may appear in the scene illustration.
- Wrong tap: random message from a pool of 3 to 5, small shake or ripple at the tap point, increment attempts. The game can never get stuck.
- Hints: after 3 misses show the text hint; after 6 misses make the area around the cat sparkle.
- Correct tap: cat pops out, success message, Continue button.

**Gift**
- Tapping the box or the visible "Open the Gift" button opens it. Both do the same thing.

**Scrapbook**
- Mobile: one page per screen, swipe plus Prev/Next buttons, page indicator.
- Desktop (900px and up): two-page spread.
- Polaroid: tap opens a lightbox with the caption; close by tap outside, close button, or Escape.
- Sticky note: tap flips or opens it to reveal the message.
- Last page is the long personal message with a signature.
- The Next button to the following stage becomes active after the last page has been seen.

**Curiosity (optional)**
- Skip is always visible. Reply text is neutral and positive. Never judge the answer.

**Guestbook**
- Nickname optional (max 40), message required (1 to 1000) with a live character counter.
- Hidden honeypot input (visually hidden, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden="true"`). If filled, pretend success and do not send.
- Success state replaces the form. No message list is ever shown.
- Error keeps the text and offers retry.

**Finale**
- Sequence: warm background shift, cat walks in with cake, candle lights, prompt "Make a wish... then tap to blow the candle", tap or hold extinguishes the flame, confetti bursts, greeting with the recipient's name, then the Replay button.
- If reduced motion is on: skip the walk and confetti, show the cake and a static greeting, keep the blow-out interaction as a simple tap.

## 8. Progress and navigation

- Small progress dots at the top reflecting the active stages only (skip hidden stages).
- A subtle back arrow on stages where going back makes sense (2, 4, 5, 6, 7).
- A small mute toggle (corner) if music is enabled.

## 9. Images

- Use WebP. Provide width and height or `aspect-ratio` to avoid layout shift.
- Lazy-load everything except the Welcome cat and the Mood screen assets.
- Placeholders are acceptable during development but must be easy to swap (same filename and aspect ratio).
