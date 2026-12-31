/**
 * Cookie consent, stored in the visitor's browser.
 * Analytics is off until the visitor allows it. Before adding any analytics or
 * marketing script, load it only when `hasAnalyticsConsent()` returns true.
 */

const KEY = "pmc_cookie_consent_v1";
const CHANGE_EVENT = "pmc-cookie-consent-changed";
export const OPEN_SETTINGS_EVENT = "pmc-open-cookie-settings";
/** Ask again after six months. */
const MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000;

/** Used when the browser blocks storage, so the banner can still be closed. */
let memoryChoice: string | null = null;

export function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

/** The saved choice as stored text, or null if there is none or it has expired. */
export function getConsentSnapshot(): string | null {
  let raw = memoryChoice;
  try {
    raw = window.localStorage.getItem(KEY) ?? memoryChoice;
    if (!raw) return null;
    const { timestamp } = JSON.parse(raw) as { timestamp?: number };
    return timestamp && Date.now() - timestamp < MAX_AGE_MS ? raw : null;
  } catch {
    return memoryChoice;
  }
}

export function hasAnalyticsConsent(): boolean {
  const raw = getConsentSnapshot();
  if (!raw) return false;
  try {
    return (JSON.parse(raw) as { analytics?: boolean }).analytics === true;
  } catch {
    return false;
  }
}

export function saveConsent(analytics: boolean) {
  const raw = JSON.stringify({ analytics, timestamp: Date.now() });
  memoryChoice = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
