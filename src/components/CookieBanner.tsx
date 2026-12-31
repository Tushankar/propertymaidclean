"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  OPEN_SETTINGS_EVENT,
  getConsentSnapshot,
  hasAnalyticsConsent,
  openCookieSettings,
  saveConsent,
  subscribeConsent,
} from "@/lib/consent";
import { toast } from "@/lib/toast";

const SOLID =
  "rounded-lg bg-foreground px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700";
const QUIET =
  "rounded-lg px-3 py-2.5 text-sm font-semibold text-foreground underline underline-offset-4 hover:text-primary";

/** `undefined` on the server, so the banner never flashes before the saved choice is read. */
const getServerSnapshot = () => undefined;

export function CookieBanner() {
  const choice = useSyncExternalStore(subscribeConsent, getConsentSnapshot, getServerSnapshot);
  const dialog = useRef<HTMLDialogElement>(null);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    function open() {
      setAnalytics(hasAnalyticsConsent());
      if (!dialog.current?.open) dialog.current?.showModal();
    }
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  function choose(allowAnalytics: boolean) {
    saveConsent(allowAnalytics);
    dialog.current?.close();
    toast.success("Cookie preferences saved.");
  }

  return (
    <>
      {choice === null && (
        <section
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-[76px] z-50 border-t border-border bg-white shadow-[0_-4px_20px_rgba(15,23,42,0.08)] md:bottom-0"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-8 lg:px-8">
            <p className="max-w-2xl text-sm leading-6 text-muted">
              We use essential browser storage to run this site. We will only use analytics
              cookies if you allow them.{" "}
              <Link href="/privacy" className="text-primary underline hover:text-primary-hover">
                Privacy Policy
              </Link>
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button type="button" onClick={openCookieSettings} className={QUIET}>
                Cookie settings
              </button>
              <button type="button" onClick={() => choose(false)} className={SOLID}>
                Reject optional
              </button>
              <button type="button" onClick={() => choose(true)} className={SOLID}>
                Accept all
              </button>
            </div>
          </div>
        </section>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="cookie-settings-title"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl bg-white p-6 text-foreground shadow-2xl backdrop:bg-slate-900/50"
      >
        <h2 id="cookie-settings-title" className="text-xl font-bold">
          Cookie settings
        </h2>
        <ul className="mt-4 divide-y divide-border border-y border-border">
          <li className="flex items-start justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold">Essential</p>
              <p className="mt-1 text-sm text-muted">
                Remembers this choice and keeps forms working. Always on.
              </p>
            </div>
            <input
              type="checkbox"
              checked
              disabled
              aria-label="Essential storage, always on"
              className="mt-1 h-5 w-5 accent-primary"
            />
          </li>
          <li>
            <label className="flex cursor-pointer items-start justify-between gap-4 py-4">
              <span>
                <span className="block text-sm font-semibold">Analytics</span>
                <span className="mt-1 block text-sm text-muted">
                  Shows us which pages are used, so we can improve them.
                </span>
              </span>
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-primary"
              />
            </label>
          </li>
        </ul>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => dialog.current?.close()} className={QUIET}>
            Cancel
          </button>
          <button type="button" onClick={() => choose(analytics)} className={SOLID}>
            Save choices
          </button>
        </div>
      </dialog>
    </>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Cookie settings
    </button>
  );
}
