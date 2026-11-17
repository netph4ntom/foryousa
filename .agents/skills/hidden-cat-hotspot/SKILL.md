---
name: hidden-cat-hotspot
description: Build and calibrate the hotspot for the Find the Hidden Cat mini game so it stays accurate on every screen size, is easy to tap, and never freezes. Use when implementing or debugging the HiddenCat screen, changing the room illustration, or moving the cat's position.
---

# Hidden cat hotspot

The game works like this: one room illustration, one hidden cat, tap to find it. The hard part is accuracy across screen sizes and making wrong taps feel fun rather than frustrating.

## 1. Core principle: percent coordinates in a fixed aspect-ratio box

Never use pixel positions. The scene is a container with a fixed `aspect-ratio`, the room image fills it, and every position is a percentage of the container.

```jsx
// src/components/screens/HiddenCat.jsx (structure)
<div className="scene" style={{ aspectRatio: config.game.aspectRatio /* e.g. "4 / 5" */ }} onPointerDown={handleScenePointer}>
  <img src={config.game.roomSrc} alt={copy.game.sceneAlt} draggable={false} />
  {/* The hidden cat is part of the room artwork or a separate transparent layer */}
  {found && <CatPopOut style={{ left: `${t.x}%`, top: `${t.y}%` }} />}
  {hintLevel >= 2 && !found && <Sparkle style={{ left: `${t.x}%`, top: `${t.y}%` }} />}
</div>
```

```css
.scene { position: relative; width: 100%; max-width: 430px; margin-inline: auto; overflow: hidden; touch-action: manipulation; user-select: none; }
.scene img { width: 100%; height: 100%; object-fit: cover; display: block; }
```

Use `object-fit: cover` only if the container's aspect ratio equals the image's aspect ratio. If they differ, coordinates will drift. Keep them identical, or use `contain` and compute against the displayed image rectangle.

## 2. Config

```js
// src/config.js
export const game = {
  roomSrc: "/rooms/room.webp",
  aspectRatio: "4 / 5",
  // Target rectangle in percent of the scene (x, y = center; w, h = size)
  target: { x: 71.5, y: 63.0, w: 12, h: 10 },
  minTapPx: 44,            // minimum hit size on screen
  hintAfterMisses: 3,      // text hint
  sparkleAfterMisses: 6,   // visual hint around the target
};
```

Coordinates for the target must be **measured from the final artwork**, not guessed. See section 5.

## 3. Hit detection

Compute the tap position as a percentage of the scene's bounding box, then test against the target rectangle, **expanded to at least 44 by 44 CSS pixels** so tiny cats are still tappable.

```js
export function isHit(event, sceneEl, target, minTapPx = 44) {
  const rect = sceneEl.getBoundingClientRect();
  const px = event.clientX - rect.left;
  const py = event.clientY - rect.top;

  const cx = (target.x / 100) * rect.width;
  const cy = (target.y / 100) * rect.height;
  const halfW = Math.max((target.w / 100) * rect.width, minTapPx) / 2;
  const halfH = Math.max((target.h / 100) * rect.height, minTapPx) / 2;

  return Math.abs(px - cx) <= halfW && Math.abs(py - cy) <= halfH;
}
```

Use `onPointerDown` (not `onClick`) for responsiveness on touch screens. Ignore events after the game has been won.

## 4. Behavior rules

- **Wrong tap:** increment `gameAttempts`, show a random message from `copy.game.wrong` (never the same one twice in a row), and show a small ripple or shake at the tap point. Messages are announced via `aria-live="polite"`.
- **Hints:** at `hintAfterMisses` misses, show `copy.game.hintText` (must not name the exact object). At `sparkleAfterMisses`, show a subtle sparkle around the target. Set `hintUsed = true` when either appears.
- **Correct tap:** cat pops out with an animation, show `copy.game.found`, reveal Continue. Lock further taps.
- **Never freeze:** rapid taps must be safe (debounce the message animation, not the hit test). No state should require a timer to recover.
- **Only one cat** is visible in the artwork. Other animals or plush toys in the scene must not look like the target.
- **Keyboard and screen reader:** provide a visually discreet "I'm stuck, give me a hint" button that increments the hint level. Do not provide a button that reveals the answer instantly.
- **Reduced motion:** replace ripples and pop-out with a simple fade.

## 5. Calibration helper (development only)

Add a hidden debug mode, enabled with the query `?debug=hotspot`, that:

1. Draws the target rectangle as a translucent outline over the scene.
2. On every tap, logs the tap position in percent to the console and shows it on screen: `x: 71.4%, y: 62.8%`.

This lets the user tap the cat in the real artwork, read the percent values, and paste them into `config.game.target`. The debug mode must be removed from production builds (guard with `import.meta.env.DEV` or an explicit check).

## 6. Verification checklist

- [ ] At 390 by 844 and 1280 by 800, tapping the cat's visible body counts as a hit.
- [ ] Tapping about 10% of the scene width away counts as a miss.
- [ ] A tiny target still has a hit area of at least 44 by 44 CSS pixels.
- [ ] 10 rapid wrong taps do not break or freeze the game, and messages vary.
- [ ] Hint text appears at 3 misses and sparkle at 6.
- [ ] Rotating the phone or resizing the window keeps the hotspot aligned.
- [ ] The debug overlay is absent in `npm run build` output.
