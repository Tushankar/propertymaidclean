"use client";

/** The parts every admin screen is built from. */

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Search, Trash2, X, Eye } from "lucide-react";

export function PageHead({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="adm-pagehead">
      <div className="min-w-0 flex-1 basis-80">
        <h1 className="adm-title">{title}</h1>
        {description && <p className="adm-sub">{description}</p>}
      </div>
      {actions && <div className="adm-actions">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  actions,
  flush = false,
  children,
}: {
  title?: string;
  actions?: ReactNode;
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="adm-panel">
      {title && (
        <div className="adm-panel-head">
          <h2 className="adm-h2">{title}</h2>
          {actions}
        </div>
      )}
      <div className={flush ? "" : "adm-panel-body"}>{children}</div>
    </section>
  );
}

export type Tone = "neutral" | "info" | "warn" | "ok" | "danger";

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className="adm-badge" data-tone={tone}>
      {children}
    </span>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="adm-seg" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="adm-seg-btn"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.count !== undefined && (
            <span className="ml-1.5 font-medium text-muted-light">{option.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/** On narrow screens a long list of records becomes a dropdown, so the form sits right under it. */
export function PickList({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="adm-field lg:hidden">
      <span className="adm-label">{label}</span>
      <select className="adm-input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SearchField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="adm-search">
      <Search size={18} aria-hidden="true" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="adm-input"
      />
    </div>
  );
}

export function Empty({ title, text }: { title: string; text: ReactNode }) {
  return (
    <div className="adm-empty">
      <p>{title}</p>
      <p>{text}</p>
    </div>
  );
}

/** A delete that asks once more before it acts. */
export function ConfirmDelete({ onConfirm, label = "Delete" }: { onConfirm: () => void; label?: string }) {
  const [asking, setAsking] = useState(false);
  return (
    <button
      type="button"
      className="adm-btn adm-btn--danger"
      onClick={() => (asking ? onConfirm() : setAsking(true))}
      onBlur={() => setAsking(false)}
    >
      <Trash2 size={15} aria-hidden="true" />
      {asking ? "Click again to delete" : label}
    </button>
  );
}

/**
 * One record, opened from a table row. It is not a native <dialog>, so that
 * notifications stay visible above it.
 */
export function Drawer({
  title,
  subtitle,
  onClose,
  footer,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") return close.current();
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>(
        "a[href], button:not(:disabled), input, select, textarea"
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === panel.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, []);

  return (
    <div className="adm-drawer-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="adm-drawer"
      >
        <div className="adm-drawer-head">
          <div className="min-w-0">
            <h2 id={titleId} className="adm-h2">
              {title}
            </h2>
            {subtitle && <p className="text-muted-light">{subtitle}</p>}
          </div>
          <button type="button" className="adm-btn !px-2" aria-label="Close" onClick={onClose}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="adm-drawer-body">{children}</div>
        {footer && <div className="adm-drawer-foot">{footer}</div>}
      </div>
    </div>
  );
}

/** The visible way into a record. The whole row is clickable too, and this click reaches it. */
export function ViewDetails({ of }: { of: string }) {
  return (
    <button type="button" className="adm-btn" aria-label={`View details for ${of}`}>
      <Eye size={15} aria-hidden="true" /> View details
    </button>
  );
}

let arrival: string | null = null;
/** Ask the next list screen to open this record. */
export const openOnArrival = (id: string) => {
  arrival = id;
};
export const arrivalId = () => arrival;
export const clearArrival = () => {
  arrival = null;
};
