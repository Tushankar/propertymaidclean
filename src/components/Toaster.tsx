"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import {
  dismissToast,
  getServerToasts,
  getToasts,
  subscribeToasts,
  type ToastItem,
} from "@/lib/toast";

const TONES = {
  success: { Icon: CheckCircle2, color: "text-emerald-400", duration: 4000 },
  error: { Icon: AlertCircle, color: "text-rose-400", duration: 7000 },
  info: { Icon: Info, color: "text-sky-400", duration: 5000 },
};

function Toast({ item }: { item: ToastItem }) {
  const [paused, setPaused] = useState(false);
  const { Icon, color, duration } = TONES[item.tone];

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => dismissToast(item.id), duration);
    return () => window.clearTimeout(timer);
  }, [paused, item.id, duration]);

  return (
    <li
      className="toast-in pointer-events-auto flex items-start gap-3 rounded-lg bg-foreground py-3 pl-4 pr-2 text-white shadow-lg ring-1 ring-white/10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} aria-hidden="true" />
      <p className="min-w-0 flex-1 py-0.5 text-sm leading-5">{item.message}</p>
      <button
        type="button"
        onClick={() => dismissToast(item.id)}
        aria-label="Dismiss notification"
        className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </li>
  );
}

export function Toaster() {
  const items = useSyncExternalStore(subscribeToasts, getToasts, getServerToasts);

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-20 z-[60] sm:left-auto sm:right-6 sm:w-96"
    >
      <ul className="space-y-2">
        {items.map((item) => (
          <Toast key={item.id} item={item} />
        ))}
      </ul>
    </div>
  );
}
