import { MESSAGES } from "./messages";
import type { Language } from "./types";

/** Translates an English text. Unknown texts stay in English rather than disappearing. */
export function tr(lang: Language | undefined, text: string, vars: Record<string, string | number> = {}) {
  const found = lang && lang !== "en" ? MESSAGES[text]?.[lang === "te" ? 0 : 1] : undefined;
  return (found ?? text).replace(/\{(\w+)\}/g, (all, k: string) => String(vars[k] ?? all));
}

const MISSED = /^You missed (\d+) of (\d+)(?: questions?)? on this topic in your starting quiz\.$/;

/** Reasons are stored in English, so they follow the learner when the language changes. */
export function trReason(lang: Language, reason: string) {
  const m = MISSED.exec(reason);
  return m ? tr(lang, "You missed {a} of {b} on this topic in your starting quiz.", { a: m[1], b: m[2] }) : tr(lang, reason);
}
