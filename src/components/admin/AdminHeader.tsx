"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { DEMO } from "@/lib/demo/flag";
import Link from "next/link";
import { Bell, ChevronDown, ExternalLink, LogOut, Menu, Settings, X } from "lucide-react";
import { BrandLogo } from "../BrandLogo";

export type Notice = { id: string; text: string; detail: string; tab: "bookings" | "enquiries" | "staff" };

/** A header button with a panel under it; closes on outside click and Escape. */
function Popover({
  label,
  className,
  trigger,
  width,
  children,
}: {
  label: string;
  className: string;
  trigger: ReactNode;
  width: number;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (!host.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      host.current?.querySelector("button")?.focus();
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={host}>
      <button
        type="button"
        className={className}
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </button>
      {open && (
        <div className="adm-pop" style={{ width }} role="group" aria-label={label}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

export function AdminHeader({
  section,
  email,
  notices,
  total,
  drawer,
  onMenu,
  onOpen,
  onSignOut,
}: {
  section: string;
  email: string;
  notices: Notice[];
  total: number;
  drawer: boolean;
  onMenu: () => void;
  onOpen: (tab: Notice["tab"] | "settings") => void;
  onSignOut: () => void;
}) {
  const letters = email.slice(0, 2).toUpperCase();
  return (
    <header className="adm-topbar">
      <div className="adm-topbar-group">
        <button type="button" className="adm-iconbtn adm-menu" aria-label="Menu" aria-expanded={drawer} onClick={onMenu}>
          {drawer ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
        <Link href="/" aria-label="Properties Maid Clean, view website">
          <BrandLogo theme="dark" showSince={false} />
        </Link>
        <span className="adm-sep adm-hide-sm" aria-hidden="true" />
        <p className="adm-crumbs adm-hide-sm">
          <span>Admin</span>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{section}</span>
        </p>
      </div>

      <div className="adm-topbar-actions">
        {DEMO && <span className="adm-demo adm-hide-sm">Preview · sample data</span>}
        <Link href="/" className="adm-iconbtn adm-hide-sm" aria-label="View website" title="View website">
          <ExternalLink size={17} aria-hidden="true" />
        </Link>

        <Popover
          label={total ? `Notifications, ${total} waiting` : "Notifications"}
          className="adm-iconbtn"
          width={340}
          trigger={
            <>
              <Bell size={18} aria-hidden="true" />
              {total > 0 && <span className="adm-dot-count">{total > 9 ? "9+" : total}</span>}
            </>
          }
        >
          {(close) => (
            <>
              <p className="adm-pop-head">Notifications</p>
              {notices.length === 0 && <p className="px-3 py-6 text-center text-muted-light">Nothing is waiting.</p>}
              {notices.map((notice) => (
                <button
                  key={notice.id}
                  type="button"
                  className="adm-pop-item"
                  onClick={() => {
                    close();
                    onOpen(notice.tab);
                  }}
                >
                  <span className="min-w-0">
                    <span className="block font-semibold">{notice.text}</span>
                    <span className="block truncate text-muted-light">{notice.detail}</span>
                  </span>
                </button>
              ))}
            </>
          )}
        </Popover>

        <Popover
          label={`Account, ${email}`}
          className="adm-account"
          width={280}
          trigger={
            <>
              <span className="adm-account-avatar" aria-hidden="true">{letters}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </>
          }
        >
          {(close) => (
            <>
              <div className="adm-pop-head">
                <span className="block">Owner</span>
                <span className="block truncate font-normal text-muted-light">{email}</span>
              </div>
              <button
                type="button"
                className="adm-pop-item"
                onClick={() => {
                  close();
                  onOpen("settings");
                }}
              >
                <Settings size={16} aria-hidden="true" /> Settings
              </button>
              <Link href="/" className="adm-pop-item">
                <ExternalLink size={16} aria-hidden="true" /> View website
              </Link>
              <button type="button" className="adm-pop-item is-danger" onClick={onSignOut}>
                <LogOut size={16} aria-hidden="true" /> Sign out
              </button>
            </>
          )}
        </Popover>
      </div>
    </header>
  );
}
