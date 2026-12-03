// src/config.js
// App configuration: names, feature flags, timings, game calibration.
// All visible text lives in src/content.js, NOT here.

export const config = {
  // TODO(owner): fill these in before Milestone 2
  recipientName: "palisa",
  senderName: "ndaktausiapa",

  features: {
    curiosity: true, // set false to skip stage 6 entirely
    music: true,     // starts only after the first tap ("Let's Start")
  },

  music: {
    src: "/audio/bgm.mp3", // optional; if the file is missing, music is silently disabled
    volume: 0.35,
  },

  timings: {
    welcomeHintDelayMs: 2500,   // "tap me?" bubble appears
    welcomeFallbackMs: 6000,    // Let's Start appears even without a tap
    giftAutoAdvanceMs: 2800,    // auto navigate to scrapbook after opening gift
    screenTransitionMs: 280,
    guestbookCooldownMs: 5000,  // prevents accidental double-send
  },

  // Find the Hidden Cat. Measure x/y/w/h from the FINAL artwork using ?debug=hotspot
  // (see .agents/skills/hidden-cat-hotspot/SKILL.md). Values are percent of the scene.
  game: {
    roomSrc: "/rooms/room.jpg",
    aspectRatio: "1856 / 2304",
    target: { x: 61.3, y: 66.3, w: 12, h: 10 },
    minTapPx: 44,
    hintAfterMisses: 3,
    sparkleAfterMisses: 6,
  },

  scrapbook: {
    spreadBreakpointPx: 900, // two-page spread at or above this width
  },

  // Stage order. Do not reorder without updating docs/PRD.md.
  stages: [
    "welcome", "mood", "hiddenCat", "gift",
    "scrapbook", "curiosity", "guestbook", "finale",
  ],
};
