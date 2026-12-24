/** Accepts only paths inside this app, so ?from= cannot send a learner elsewhere. */
export function safeReturnPath(value: string | string[] | undefined | null, fallback: string) {
  if (typeof value !== "string" || !/^\/(?![/\\])/.test(value) || /[\\\s]/.test(value)) return fallback;
  return value;
}
