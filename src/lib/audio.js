// src/lib/audio.js
// Audio controller with loop, volume control, and safe error handling.
import { config } from "../config";

class AudioController {
  constructor() {
    this.audio = null;
    this.isMuted = false;
    this.hasStarted = false;
    this.listeners = new Set();
  }

  init() {
    if (this.audio || typeof window === "undefined") return;

    if (!config.features?.music || !config.music?.src) return;

    try {
      this.audio = new Audio(config.music.src);
      this.audio.loop = true;
      this.audio.volume = config.music.volume ?? 0.35;
      this.audio.muted = this.isMuted;

      // Handle loading/playback errors silently
      this.audio.addEventListener("error", () => {
        // Silently disable if audio file is missing
        this.audio = null;
        this.notify();
      });
    } catch {
      this.audio = null;
    }
  }

  play() {
    if (!config.features?.music) return;
    if (!this.audio) this.init();
    if (!this.audio) return;

    this.hasStarted = true;
    const playPromise = this.audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay policy prevented playback; ignore gracefully
      });
    }
    this.notify();
  }

  pause() {
    if (this.audio) {
      this.audio.pause();
      this.notify();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.audio) {
      this.audio.muted = this.isMuted;
    }
    this.notify();
    return this.isMuted;
  }

  getMuted() {
    return this.isMuted;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      try {
        listener({ isMuted: this.isMuted, hasStarted: this.hasStarted });
      } catch {
        // Ignore listener errors
      }
    }
  }
}

export const musicController = new AudioController();

