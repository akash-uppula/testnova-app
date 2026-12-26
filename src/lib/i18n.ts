import type { Language } from "./types";

const UI = {
  en: {
    today: "Today",
    syllabus: "Syllabus",
    settings: "Settings",
    signOut: "Sign out",
    start: "Start",
    resume: "Resume",
    change: "Change",
    snooze: "Snooze",
  },
  hi: {
    today: "आज",
    syllabus: "पाठ्यक्रम",
    settings: "सेटिंग्स",
    signOut: "साइन आउट",
    start: "शुरू करें",
    resume: "जारी रखें",
    change: "बदलें",
    snooze: "बाद में करें",
  },
  te: {
    today: "ఈరోజు",
    syllabus: "సిలబస్",
    settings: "సెట్టింగ్స్",
    signOut: "సైన్ అవుట్",
    start: "ప్రారంభించండి",
    resume: "కొనసాగించండి",
    change: "మార్చండి",
    snooze: "వాయిదా వేయండి",
  },
} as const;

export function t(lang: Language | undefined, key: keyof (typeof UI)["en"]) {
  return UI[lang ?? "en"][key];
}
