// src/content.js
// ALL user-visible text, captions, alt text, photo paths and quiz options live here.
// Components must import from this file and must NOT hardcode copy.
// Placeholders {name} and {sender} are filled by t() from src/lib/interpolate.js.
//
// Search for "TODO(owner)" to find everything you still need to write.
// Tone: warm, light, personal, never overly romantic.

export const copy = {
  // ---------- Stage 1: Welcome ----------
  welcome: {
    title: "Hey, {name}!",
    body: "Someone made a little something for you.",
    subtext: "I hope you have a few minutes to explore it.",
    sleepingBubble: "Zzz...",
    tapHint: "tap me?",
    startButton: "Let's Start",
    catAlt: "A small cat sleeping on a cushion",
  },

  // ---------- Stage 2: Mood ----------
  mood: {
    catAlt: "The cat looking at you curiously",
    question: "Before we continue... How's your day going?",
    privacy: "Only I can read your answers.",
    continueButton: "Continue",
    options: [
      { id: "good",     label: "Pretty good!",               reply: "Yay! Let's keep that good energy going." },
      { id: "tired",    label: "A little tiring.",           reply: "Then consider this your little break." },
      { id: "ordinary", label: "Just another ordinary day.", reply: "Let's make it a tiny bit less ordinary." },
      { id: "better",   label: "Better than yesterday.",     reply: "Progress counts. I'm proud of you." },
    ],
  },

  // ---------- Stage 3: Find the Hidden Cat ----------
  game: {
    title: "Find the hidden cat!",
    subtitle: "Look closely...",
    sceneAlt: "A cozy room with a bed, a bookshelf and plants. A small cat is hiding somewhere.",
    wrong: [
      "Nope! I'm not here hehe.",
      "Try somewhere else!",
      "Brrr, cold!",
      "Hmm, not even close.",
      "Almost... or maybe not.",
    ],
    hintButton: "I'm stuck, give me a hint",
    // Must NOT name the exact object or place.
    hintText: "Hint: cats love tiny, cozy corners.",
    found: "You found me! Thank you for playing with me!",
    continueButton: "Continue",
  },

  // ---------- Stage 4: Gift ----------
  gift: {
    title: "A little gift for you!",
    instruction: "Click the box to open it",
    openButton: "Open the Gift",
    continueButton: "Continue",
    boxAlt: "A closed gift box with a pink ribbon",
    openedAlt: "The gift box is open",
    catSurprise: "Tadaa! Look what I prepared for you! ✨",
  },

  // ---------- Stage 5: Scrapbook ----------
  // Pages are ordered. type: "photo" | "note" | "closing". Add or remove freely.
  scrapbook: {
    cover: {
      title: "For {name}",
      subtitle: "A few little memories",
    },
    pages: [
      // TODO(owner): replace with real photos (WebP, long side <= 1600px) and real captions.
      { type: "photo", src: "/photos/01.jpeg", alt: "TODO describe the photo", caption: "Happy Birthday" },
      { type: "note",  text: "Selamat bertambah umur sa, semoga diumur ke 21 ini semua hal baik datengnya keroyokan." },
      { type: "photo", src: "/photos/02.jpeg", alt: "TODO describe the photo", caption: "foto fav" },
      { type: "note",  text: "ndak tau mau bilang apa." },
      { type: "photo", src: "/photos/03.jpeg", alt: "TODO describe the photo", caption: "sekali lihat" },
    ],
    // Final page: the long personal message. Make this the most personal text in the project.
    closing: {
      header: "A Little Letter",
      message: "sebenernya banyak yang ingin kusampaikan tapi kayaknya mending nggak usah deh, jangan lupa senyum setiap hari!",
      signature: "— from {sender}",
    },
    ui: {
      prev: "Previous page",
      next: "Next page",
      pageIndicator: "Page {current} of {total}",
      closeLightbox: "Close",
      flipNote: "Tap to open the note",
      continueButton: "Next",
    },
  },

  // ---------- Stage 6: Curiosity (optional) ----------
  // TODO(owner): adapt these to your real relationship status. If you two are already together,
  // replace the question, e.g. "What's your favorite thing we've done together?", or set
  // config.features.curiosity = false.
  curiosity: {
    question: "How would you describe the little connection we have?",
    privacy: "Only I can read your answers.",
    options: [
      "A comfortable little friendship.",
      "Something that makes me smile.",
      "Something interesting.",
      "Still figuring it out.",
      "I don't know yet.",
    ],
    reply: "Thank you for being honest! No pressure, just a little curiosity.",
    skipButton: "Skip",
    continueButton: "Continue",
  },

  // ---------- Stage 7: Guestbook ----------
  guestbook: {
    title: "Would you like to leave me a little note?",
    subtitle: "Write anything you want",
    privacy: "Only I can read this.",
    nicknameLabel: "Nickname (optional)",
    nicknamePlaceholder: "Your nickname...",
    messageLabel: "Your message",
    messagePlaceholder: "Write here...",
    sendButton: "Send Message",
    sending: "Sending...",
    skipButton: "Skip",
    counter: "{count} / 1000",
    validation: {
      messageRequired: "Please write a little something first.",
      messageTooLong: "That's a bit long. Please keep it under 1000 characters.",
      nicknameTooLong: "Nickname must be 40 characters or fewer.",
    },
    error: "Oops, your note didn't send. Your text is still here, please try again.",
    retryButton: "Try again",
    successTitle: "Thank You!",
    success: "Your little note has been saved! Thank you for leaving something here.",
    successCatAlt: "The cat smiling happily",
    continueButton: "Continue",
  },

  // ---------- Stage 8: Finale ----------
  finale: {
    wishPrompt: "Make a wish... then tap to blow the candle.",
    blowHint: "Tap or hold the candle",
    greeting: "Happy Birthday, {name}!",
    // TODO(owner): personalize this message.
    message: "I hope this new chapter brings you lots of happiness, good health, and beautiful memories.",
    replayButton: "Replay the Journey",
    cakeAlt: "The cat carrying a birthday cake with a lit candle",
  },

  // ---------- Shared UI ----------
  ui: {
    back: "Back",
    muteOn: "Mute music",
    muteOff: "Unmute music",
    loading: "Loading...",
    imageFallback: "Image unavailable",
  },

  // ---------- Page meta ----------
  meta: {
    title: "A Little Birthday Journey",
    description: "A small website, with a big wish for you.",
  },
};
