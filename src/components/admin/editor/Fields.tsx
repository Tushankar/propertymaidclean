"use client";

/** The inputs in the website editor's left panel. */
import { useState, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2, Upload } from "lucide-react";
import type { Field, ItemField } from "@/data/editor-pages";
import type { CmsData } from "@/data/cms-schema";
import { createId, readImagePreviewCompressed } from "@/lib/browser-utils";
import { getAt } from "@/lib/cms/draft";
import { toast } from "@/lib/toast";
import { useCms } from "../../CmsProvider";

type Save = (path: string, value: unknown) => void;
export type Screen = Extract<Field, { type: "link" }>["screen"];

function TextField({
  label,
  value,
  long,
  onChange,
}: {
  label: string;
  value: string;
  long?: boolean;
  onChange: (next: string) => void;
}) {
  return (
    <label className="adm-field">
      <span className="adm-label">{label}</span>
      {long ? (
        <textarea rows={4} className="adm-input" value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type="text" className="adm-input" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (url: string) => void }) {
  const { data, addMediaItem } = useCms();
  const [open, setOpen] = useState(false);

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const url = await readImagePreviewCompressed(file, 1080, 0.8);
      addMediaItem({
        id: createId("media"),
        label: file.name,
        url,
        source: "uploaded-preview",
        addedAt: new Date().toISOString().slice(0, 10),
      });
      onChange(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload the photo.");
    }
    input.value = "";
  }

  return (
    <div className="adm-field">
      <span className="adm-label">{label}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value && <img src={value} alt="" className="cmsx-photo" />}
      <div className="flex flex-wrap gap-2">
        <label className="adm-btn">
          <Upload size={14} aria-hidden="true" /> Upload
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} className="sr-only" />
        </label>
        <button type="button" className="adm-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
          <ImagePlus size={14} aria-hidden="true" /> {open ? "Hide library" : "Choose from library"}
        </button>
      </div>
      {open && (
        <div className="cmsx-library">
          {data.mediaLibrary.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-pressed={item.url === value}
              onClick={() => onChange(item.url)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** A card in a list, with move and remove. */
function Card({
  title,
  index,
  count,
  onMove,
  onRemove,
  children,
}: {
  title: string;
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="cmsx-card">
      <div className="cmsx-card-head">
        <span>
          {title} {index + 1}
        </span>
        <span className="flex">
          <button type="button" className="cmsx-mini" aria-label={`Move ${title} ${index + 1} up`} disabled={index === 0} onClick={() => onMove(index - 1)}>
            <ArrowUp size={14} aria-hidden="true" />
          </button>
          <button type="button" className="cmsx-mini" aria-label={`Move ${title} ${index + 1} down`} disabled={index === count - 1} onClick={() => onMove(index + 1)}>
            <ArrowDown size={14} aria-hidden="true" />
          </button>
          <button type="button" className="cmsx-mini" aria-label={`Remove ${title} ${index + 1}`} onClick={onRemove}>
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </span>
      </div>
      {children}
    </div>
  );
}

const moved = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

function ItemInput({ field, value, onChange }: { field: ItemField; value: unknown; onChange: (next: unknown) => void }) {
  if (field.kind === "stars") {
    return (
      <label className="adm-field">
        <span className="adm-label">{field.label}</span>
        <select className="adm-input" value={Number(value)} onChange={(e) => onChange(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return <TextField label={field.label} value={String(value ?? "")} long={field.kind === "textarea"} onChange={onChange} />;
}

function ListField({
  field,
  data,
  save,
}: {
  field: Extract<Field, { type: "strings" | "items" }>;
  data: CmsData;
  save: Save;
}) {
  const list = (getAt(data, field.path) ?? []) as unknown[];
  const set = (next: unknown[]) => save(field.path, next);
  const add = () =>
    set([...list, field.type === "strings" ? "" : { id: createId("item"), ...field.blank }]);

  return (
    <div className="adm-field">
      <span className="adm-label">{field.label}</span>
      {list.map((item, i) => {
        const record = item as Record<string, unknown>;
        return (
          <Card
            key={field.type === "items" ? String(record.id) : i}
            title={field.item}
            index={i}
            count={list.length}
            onMove={(to) => set(moved(list, i, to))}
            onRemove={() => set(list.filter((_, at) => at !== i))}
          >
            {field.type === "strings" ? (
              <TextField
                label=""
                value={String(item)}
                long={field.long}
                onChange={(next) => set(list.map((x, at) => (at === i ? next : x)))}
              />
            ) : (
              field.fields.map((f) => (
                <ItemInput
                  key={f.key}
                  field={f}
                  value={record[f.key]}
                  onChange={(next) => set(list.map((x, at) => (at === i ? { ...record, [f.key]: next } : x)))}
                />
              ))
            )}
          </Card>
        );
      })}
      <button type="button" className="adm-btn" onClick={add}>
        <Plus size={14} aria-hidden="true" /> Add {field.item.toLowerCase()}
      </button>
    </div>
  );
}

export function FieldInput({
  field,
  data,
  save,
  onOpenScreen,
}: {
  field: Field;
  data: CmsData;
  save: Save;
  onOpenScreen: (screen: Screen) => void;
}) {
  if (field.type === "link") {
    return (
      <div className="cmsx-note">
        {field.label}
        <br />
        <button type="button" onClick={() => onOpenScreen(field.screen)}>
          Open that screen
        </button>
      </div>
    );
  }
  return (
    <div data-field={field.path}>
      {field.type === "strings" || field.type === "items" ? (
        <ListField field={field} data={data} save={save} />
      ) : field.type === "image" ? (
        <ImageField label={field.label} value={String(getAt(data, field.path))} onChange={(url) => save(field.path, url)} />
      ) : (
        <TextField
          label={field.label}
          value={String(getAt(data, field.path) ?? "")}
          long={field.type === "textarea"}
          onChange={(next) => save(field.path, field.path === "site.whatsappNumber" ? next.replace(/\D/g, "") : next)}
        />
      )}
    </div>
  );
}
