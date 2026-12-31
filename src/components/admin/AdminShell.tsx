"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BarChart3,
  CalendarCheck2,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  PanelLeft,
  Settings,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import { useCms } from "../CmsProvider";
import { BrandLogo } from "../BrandLogo";
import { signInAdminStub, signOutAdminStub } from "@/lib/browser-utils";
import { toast } from "@/lib/toast";
import {
  AdminBookingsTab,
  AdminEnquiriesTab,
  AdminStaffAppsTab,
} from "./AdminOpsTabs";
import { AdminProfilesTab } from "./AdminProfilesTab";
import {
  AdminAreasTab,
  AdminBlogMediaTab,
  AdminReviewsFaqsTab,
  AdminServicesTab,
  AdminSettingsTab,
} from "./AdminContentTabs";
import { AdminAnalyticsTab, AdminSeoAiTab } from "./AdminSeoAnalyticsTabs";
import { AdminHeader, type Notice } from "./AdminHeader";
import { Dashboard } from "./Dashboard";
import { SiteEditor } from "./editor/SiteEditor";
import { SAMPLE_FLAG, useSampleData } from "./sample-data";

const NAV = [
  {
    group: "Overview",
    items: [
      { id: "overview", label: "Dashboard", icon: LayoutDashboard },
      { id: "analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    group: "Operations",
    items: [
      { id: "bookings", label: "Bookings", icon: CalendarCheck2 },
      { id: "enquiries", label: "Enquiries", icon: Inbox },
      { id: "staff", label: "Staff applications", icon: Users },
      { id: "cleaners", label: "Cleaners", icon: UserCheck },
    ],
  },
  {
    group: "Content",
    items: [
      { id: "home", label: "Website editor", icon: Home },
      { id: "services", label: "Services and prices", icon: Sparkles },
      { id: "areas", label: "Areas", icon: MapPin },
      { id: "blog", label: "Blog and media", icon: FileText },
      { id: "reviews", label: "Reviews and FAQs", icon: Star },
    ],
  },
  {
    group: "Configuration",
    items: [
      { id: "seo", label: "SEO and AI", icon: Globe },
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
] as const;

type AdminTab = (typeof NAV)[number]["items"][number]["id"];

const ALL_ITEMS = NAV.flatMap((section) => section.items.map((item) => ({ ...item })));

/** The open screen lives in the address (#bookings), so reload and Back work. */
function subscribeHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
const readHash = () => window.location.hash.slice(1);
const serverHash = () => "";

const RAIL_KEY = "pmc_admin_sidebar_rail";

export function AdminShell() {
  const { adminSession } = useCms();
  return adminSession ? <Portal email={adminSession.email} /> : <SignIn />;
}

function Portal({ email }: { email: string }) {
  const { data, setAdminSession } = useCms();
  const hash = useSyncExternalStore(subscribeHash, readHash, serverHash);
  const current = ALL_ITEMS.find((item) => item.id === hash) ?? ALL_ITEMS[0];
  const [drawer, setDrawer] = useState(false);
  const [closed, setClosed] = useState<string[]>([]);
  const [rail, setRail] = useState(() => {
    try {
      return window.localStorage.getItem(RAIL_KEY) === "1";
    } catch {
      return false;
    }
  });

  const counts: Partial<Record<AdminTab, number>> = {
    bookings: data.bookings.filter((b) => b.status === "new").length,
    enquiries: data.enquiries.filter((e) => e.status === "new").length,
    staff: data.staffApplications.filter((a) => a.status === "pending").length,
  };

  const notices: Notice[] = [
    ...data.bookings
      .filter((b) => b.status === "new")
      .map((b) => ({ id: b.id, text: `New booking from ${b.customerName}`, detail: b.serviceTitle, tab: "bookings" as const })),
    ...data.enquiries
      .filter((e) => e.status === "new")
      .map((e) => ({ id: e.id, text: `Message from ${e.name}`, detail: e.message, tab: "enquiries" as const })),
    ...data.staffApplications
      .filter((a) => a.status === "pending")
      .map((a) => ({ id: a.id, text: `Application from ${a.fullName}`, detail: a.areas.join(", "), tab: "staff" as const })),
  ].slice(0, 7);

  // First visit with nothing stored: fill the admin with sample records so it can be reviewed.
  const { load } = useSampleData();
  const empty = !data.bookings.length && !data.enquiries.length && !data.staffApplications.length;
  useEffect(() => {
    let flag: string | null = "blocked";
    try {
      flag = window.localStorage.getItem(SAMPLE_FLAG);
    } catch {
      // Storage is blocked: leave the admin empty.
    }
    if (empty && flag === null) load();
  }, [empty, load]);

  function go(id: AdminTab) {
    window.history.pushState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    setDrawer(false);
  }

  function toggleRail() {
    try {
      window.localStorage.setItem(RAIL_KEY, rail ? "0" : "1");
    } catch {
      // Storage is blocked: the choice lasts for this visit only.
    }
    setRail(!rail);
  }

  async function signOut() {
    await signOutAdminStub();
    setAdminSession(null);
  }

  // The website editor takes the whole window, so the page being edited has room.
  if (current.id === "home") {
    return <SiteEditor onExit={() => go("overview")} onOpenScreen={go} />;
  }

  return (
    <div className={`adm${rail ? " is-rail" : ""}${drawer ? " is-open" : ""}`}>
      <AdminHeader
        section={current.label}
        email={email}
        notices={notices}
        total={notices.length ? (counts.bookings ?? 0) + (counts.enquiries ?? 0) + (counts.staff ?? 0) : 0}
        drawer={drawer}
        onMenu={() => setDrawer(!drawer)}
        onOpen={go}
        onSignOut={signOut}
      />

      <div className="adm-frame">
        <div className="adm-shell">
          <aside className="adm-side" aria-label="Admin sections">
            <div className="adm-side-head">
              <button type="button" className="adm-nav-link" aria-expanded={!rail} onClick={toggleRail} title={rail ? "Expand sidebar" : undefined}>
                <PanelLeft aria-hidden="true" />
                <span className="adm-nav-label">Collapse</span>
              </button>
            </div>
            <nav className="adm-nav">
              {NAV.map((section) => {
                const open = rail || !closed.includes(section.group);
                return (
                  <div key={section.group} className="contents">
                    <button
                      type="button"
                      className="adm-nav-group"
                      aria-expanded={open}
                      onClick={() =>
                        setClosed((list) =>
                          list.includes(section.group)
                            ? list.filter((g) => g !== section.group)
                            : [...list, section.group]
                        )
                      }
                    >
                      {section.group}
                      <ChevronDown size={14} aria-hidden="true" />
                    </button>
                    {open &&
                      section.items.map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          className="adm-nav-link"
                          aria-current={current.id === id ? "page" : undefined}
                          aria-label={label}
                          title={rail ? label : undefined}
                          onClick={() => go(id)}
                        >
                          <Icon strokeWidth={1.85} aria-hidden="true" />
                          <span className="adm-nav-label">{label}</span>
                          {!!counts[id] && <span className="adm-nav-count">{counts[id]}</span>}
                        </button>
                      ))}
                  </div>
                );
              })}
            </nav>
            <div className="adm-user">
              <span className="adm-avatar" aria-hidden="true">{email.slice(0, 2).toUpperCase()}</span>
              <span className="adm-user-text">
                <b title={email}>{email}</b>
                <span>Owner</span>
              </span>
              <button type="button" className="adm-nav-link !w-8 !justify-center !p-0" aria-label="Sign out" title="Sign out" onClick={signOut}>
                <LogOut aria-hidden="true" />
              </button>
            </div>
          </aside>

          <button type="button" className="adm-backdrop" aria-label="Close menu" tabIndex={-1} onClick={() => setDrawer(false)} />

          <main id="main-content" key={current.id} className="adm-body">
            <div className="adm-main">
              {current.id === "overview" && <Dashboard go={go} />}
              {current.id === "analytics" && <AdminAnalyticsTab />}
              {current.id === "bookings" && <AdminBookingsTab onToast={toast.success} />}
              {current.id === "enquiries" && <AdminEnquiriesTab onToast={toast.success} />}
              {current.id === "staff" && <AdminStaffAppsTab onToast={toast.success} />}
              {current.id === "cleaners" && <AdminProfilesTab onToast={toast.success} />}
              {current.id === "services" && <AdminServicesTab onToast={toast.success} />}
              {current.id === "areas" && <AdminAreasTab onToast={toast.success} />}
              {current.id === "blog" && <AdminBlogMediaTab onToast={toast.success} />}
              {current.id === "reviews" && <AdminReviewsFaqsTab onToast={toast.success} />}
              {current.id === "seo" && <AdminSeoAiTab onToast={toast.success} />}
              {current.id === "settings" && <AdminSettingsTab onToast={toast.success} />}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

function SignIn() {
  const { setAdminSession } = useCms();
  const [email, setEmail] = useState("owner@propertiesmaidclean.co.uk");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      toast.error("Please enter a valid email address.");
      document.getElementById("adm-email")?.focus();
      return;
    }
    if (!password.trim()) {
      setPasswordError("Please enter your password.");
      toast.error("Please enter your password.");
      document.getElementById("adm-pass")?.focus();
      return;
    }
    setBusy(true);
    setAdminSession(await signInAdminStub(email.trim(), password));
    setBusy(false);
  }

  return (
    <div className="adm-signin">
      <aside className="adm-signin-art">
        <Image src="/images/home-team.jpg" alt="" fill sizes="50vw" priority className="object-cover" />
        <BrandLogo theme="dark" />
        <div className="max-w-md">
          <p className="font-heading text-3xl font-bold leading-tight">
            Run your cleaning business from one place
          </p>
          <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
            {[
              "Bookings, enquiries and staff applications",
              "Cleaner profiles, services and prices",
              "Website pages, blog and search settings",
            ].map((line) => (
              <li key={line} className="flex items-center gap-2.5">
                <Check size={16} className="shrink-0 text-primary-bright" aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main id="main-content" className="adm-signin-main">
        <div className="w-full max-w-sm">
          <div className="mb-10 min-[960px]:hidden">
            <BrandLogo />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Sign in</h1>
          <p className="mt-2 text-muted">Use your owner account to open the admin.</p>

          <form onSubmit={handleLogin} noValidate className="mt-8 space-y-5">
            <div className="adm-field">
              <label htmlFor="adm-email" className="adm-label">Email</label>
              <input
                id="adm-email"
                type="email"
                autoComplete="email"
                value={email}
                aria-invalid={!!error}
                aria-describedby={error ? "adm-email-err" : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                className="adm-input"
              />
              {error && (
                <p id="adm-email-err" className="text-sm font-medium text-red-700">{error}</p>
              )}
            </div>
            <div className="adm-field">
              <label htmlFor="adm-pass" className="adm-label">Password</label>
              <div className="relative">
                <input
                  id="adm-pass"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  aria-invalid={!!passwordError}
                  aria-describedby={passwordError ? "adm-pass-err" : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setPasswordError("");
                  }}
                  className="adm-input !pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-light hover:text-primary"
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {passwordError && (
                <p id="adm-pass-err" className="text-sm font-medium text-red-700">{passwordError}</p>
              )}
            </div>
            <button type="submit" disabled={busy} className="adm-btn adm-btn--primary w-full disabled:opacity-60">
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-5 rounded-xl bg-surface-blush px-4 py-3 text-sm text-muted">
            Demo mode: any password works until real sign-in is connected.
          </p>
          <p className="mt-8 text-center">
            <Link href="/" className="text-sm font-semibold text-muted hover:text-primary">
              Back to website
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
