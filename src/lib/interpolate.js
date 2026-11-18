// src/lib/interpolate.js
// Replaces {name} and {sender} (and any other {key}) in copy strings.
import { config } from "../config.js";

const defaults = {
  name: config.recipientName,
  sender: config.senderName,
};

export function t(text, vars = {}) {
  if (typeof text !== "string") return text;
  const all = { ...defaults, ...vars };
  return text.replace(/\{(\w+)\}/g, (match, key) => (key in all ? all[key] : match));
}
