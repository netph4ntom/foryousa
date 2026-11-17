// src/lib/hitTest.js
// Measures hit detection against target rectangle in percent coordinates,
// ensuring minimum hit area of minTapPx (default 44px) for accessibility.

export function isHit(event, sceneEl, target, minTapPx = 44) {
  if (!sceneEl || !target) return false;
  const rect = sceneEl.getBoundingClientRect();
  const px = event.clientX - rect.left;
  const py = event.clientY - rect.top;

  const cx = (target.x / 100) * rect.width;
  const cy = (target.y / 100) * rect.height;
  const halfW = Math.max((target.w / 100) * rect.width, minTapPx) / 2;
  const halfH = Math.max((target.h / 100) * rect.height, minTapPx) / 2;

  return Math.abs(px - cx) <= halfW && Math.abs(py - cy) <= halfH;
}

