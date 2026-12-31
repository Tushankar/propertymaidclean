"use client";

import { useState, type ChangeEvent } from "react";
import Link from "next/link";
import { Plus, Search, UploadCloud, UserCheck } from "lucide-react";
import { useCms } from "../CmsProvider";
import { Badge, ConfirmDelete } from "./kit";
import type { CleanerProfile } from "@/data/professionals";
import { createId, readImagePreviewCompressed } from "@/lib/browser-utils";
import { toast } from "@/lib/toast";
import { cleanerSchema, firstError } from "@/lib/content/validation";

function emptyCleaner(): CleanerProfile {
  return {
    id: createId("cleaner"),
    name: "",
    roleTitle: "Cleaning Professional",
    photoUrl: null,
    bio: "",
    areas: ["London"],
    services: ["regular-cleaning"],
    availability: "Mon–Fri · Flexible",
    experienceLabel: "",
    rating: null,
    reviewCount: null,
    dbsChecked: true,
    insured: true,
    vetted: true,
    rightToWorkVerified: true,
    status: "active",
    isPlaceholder: false,
  };
}

export function AdminProfilesTab({ onToast }: { onToast: (msg: string) => void }) {
  const { data, upsertCleaner, deleteCleaner } = useCms();
  const [editing, setEditing] = useState<CleanerProfile | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">("all");
  const [areaFilter, setAreaFilter] = useState<string>("all");

  const areaOptions = Array.from(
    new Set([...data.counties.map((c) => c.name), ...data.towns.map((t) => t.name)])
  );

  const filteredCleaners = data.cleaners.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (areaFilter !== "all" && !c.areas.includes(areaFilter)) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${c.name} ${c.roleTitle} ${c.bio} ${c.areas.join(" ")} ${c.services.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    if (!editing) return;
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const preview = await readImagePreviewCompressed(file, 480, 0.78);
      setEditing({ ...editing, photoUrl: preview });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load photo.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="adm-pagehead">
        <div>
          <h1 className="adm-title">Cleaner Profiles</h1>
          <p className="adm-sub">
            Edits appear immediately on{" "}
            <Link href="/professionals" className="font-semibold text-primary underline">
              /professionals
            </Link>
            . Tip: verified Google reviews mention team members <strong>Lola</strong> and{" "}
            <strong>Munil</strong> — replace placeholders with real profiles when ready.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(emptyCleaner())}
          className="adm-btn adm-btn--primary"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Cleaner Profile
        </button>
      </div>

      {editing && (
        <div className="adm-card space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="adm-h2">
              {data.cleaners.some((c) => c.id === editing.id)
                ? `Edit: ${editing.name || "Profile"}`
                : "New Cleaner Profile"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-semibold text-muted hover:text-foreground"
            >
              Cancel
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {editing.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={editing.photoUrl}
                alt="Cleaner preview"
                className="h-16 w-16 rounded-2xl object-cover border border-border"
              />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-surface border border-border flex items-center justify-center text-muted-light">
                <UserCheck className="w-6 h-6" />
              </div>
            )}
            <label className="adm-btn">
              <UploadCloud className="w-4 h-4 text-primary" />
              Upload Photo Preview
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
            {editing.photoUrl && (
              <button
                type="button"
                onClick={() => setEditing({ ...editing, photoUrl: null })}
                className="text-xs text-red-700 underline"
              >
                Remove photo
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="adm-field">
              <label className="adm-label">Display Name</label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="adm-input"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Role / Subtitle</label>
              <input
                type="text"
                value={editing.roleTitle}
                onChange={(e) => setEditing({ ...editing, roleTitle: e.target.value })}
                className="adm-input"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Availability</label>
              <input
                type="text"
                value={editing.availability}
                onChange={(e) => setEditing({ ...editing, availability: e.target.value })}
                className="adm-input"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Status</label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as CleanerProfile["status"],
                  })
                }
                className="adm-input"
              >
                <option value="active">Active (visible on /professionals)</option>
                <option value="paused">Paused (hidden)</option>
              </select>
            </div>
            <div className="adm-field">
              <label className="adm-label">
                Verified Rating (leave blank if pending)
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={editing.rating ?? ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    rating: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="adm-input"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">
                Verified Review Count (leave blank if pending)
              </label>
              <input
                type="number"
                min="0"
                value={editing.reviewCount ?? ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    reviewCount: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="adm-input"
              />
            </div>
          </div>

          <div className="adm-field">
            <label className="adm-label">Bio</label>
            <textarea
              rows={2}
              value={editing.bio}
              onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
              className="adm-input"
            />
          </div>

          <div className="space-y-1.5">
            <p className="adm-label">Areas Covered</p>
            <div className="flex flex-wrap gap-1.5">
              {areaOptions.map((area) => {
                const checked = editing.areas.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        areas: checked
                          ? editing.areas.filter((a) => a !== area)
                          : [...editing.areas, area],
                      })
                    }
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                      checked
                        ? "border-primary bg-surface-blush text-primary"
                        : "border-border bg-white text-muted"
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="adm-label">Services Offered</p>
            <div className="flex flex-wrap gap-1.5">
              {data.services.map((svc) => {
                const checked = editing.services.includes(svc.slug);
                return (
                  <button
                    key={svc.slug}
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        services: checked
                          ? editing.services.filter((s) => s !== svc.slug)
                          : [...editing.services, svc.slug],
                      })
                    }
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                      checked
                        ? "border-teal bg-surface-teal text-teal"
                        : "border-border bg-white text-muted"
                    }`}
                  >
                    {svc.shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={editing.dbsChecked}
                onChange={(e) => setEditing({ ...editing, dbsChecked: e.target.checked })}
              />
              DBS Checked
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={editing.insured}
                onChange={(e) => setEditing({ ...editing, insured: e.target.checked })}
              />
              Insured
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={editing.vetted}
                onChange={(e) => setEditing({ ...editing, vetted: e.target.checked })}
              />
              Vetted
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={editing.isPlaceholder}
                onChange={(e) =>
                  setEditing({ ...editing, isPlaceholder: e.target.checked })
                }
              />
              Mark as placeholder
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                const problem = firstError(cleanerSchema, editing);
                if (problem) {
                  toast.error(problem);
                  return;
                }
                upsertCleaner({ ...editing, name: editing.name.trim() });
                onToast(`Saved cleaner profile: ${editing.name}`);
                setEditing(null);
              }}
              className="adm-btn adm-btn--primary"
            >
              Save Profile
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="adm-btn"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="adm-filters flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="w-4 h-4 text-muted-light absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, role, bio, area, or service…"
            aria-label="Search cleaner profiles"
            className="adm-input !pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "paused")}
          aria-label="Filter cleaners by status"
          className="adm-input !w-auto"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
        </select>
        <select
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          aria-label="Filter cleaners by area"
          className="adm-input !w-auto"
        >
          <option value="all">All areas</option>
          {areaOptions.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <span className="text-xs text-muted whitespace-nowrap">
          {filteredCleaners.length} of {data.cleaners.length}
        </span>
      </div>

      {filteredCleaners.length === 0 ? (
        <div className="adm-card adm-empty">
          <p className="text-sm font-semibold text-foreground">
            {data.cleaners.length === 0
              ? "No cleaner profiles yet"
              : "No cleaner profiles match your filters"}
          </p>
          <p className="text-xs text-muted">
            {data.cleaners.length === 0
              ? "Add a cleaner profile or approve a staff application."
              : "Try clearing your search or switching status/area filters."}
          </p>
          {(search || statusFilter !== "all" || areaFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setAreaFilter("all");
              }}
              className="adm-btn"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="adm-panel adm-table-wrap">
          <table className="adm-table adm-table--stack">
            <thead>
              <tr>
                <th>Cleaner</th>
                <th>Areas</th>
                <th>Rating</th>
                <th>Status</th>
                <th className="is-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCleaners.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {c.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.photoUrl} alt="" className="h-10 w-10 shrink-0 rounded-full border border-border object-cover" />
                      ) : (
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-muted-light">
                          <UserCheck className="w-4 h-4" aria-hidden="true" />
                        </span>
                      )}
                      <span>
                        <span className="adm-cell-title">{c.name}</span>
                        <span className="adm-cell-sub">{c.isPlaceholder ? "Placeholder profile" : c.roleTitle}</span>
                      </span>
                    </div>
                  </td>
                  <td data-label="Areas">{c.areas.slice(0, 3).join(", ")}</td>
                  <td data-label="Rating">
                    {c.rating === null
                      ? "Not rated"
                      : `${c.rating.toFixed(1)}${c.reviewCount !== null ? ` (${c.reviewCount})` : ""}`}
                  </td>
                  <td data-label="Status">
                    <Badge tone={c.status === "active" ? "ok" : "neutral"}>{c.status}</Badge>
                  </td>
                  <td className="adm-cell-action">
                    <span className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({ ...c, areas: [...c.areas], services: [...c.services] })
                        }
                        className="adm-btn"
                      >
                        Edit
                      </button>
                      <ConfirmDelete
                        onConfirm={() => {
                          deleteCleaner(c.id);
                          onToast(`Deleted ${c.name}.`);
                        }}
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
