"use client";

/** Content editors shared by the admin screens. */

import { useState } from "react";
import type { ServiceItem } from "@/data/services";

const SPLIT = { line: /\n/, paragraph: /\n{2,}/, comma: /,/ };
const JOIN = { line: "\n", paragraph: "\n\n", comma: ", " };

/**
 * Edits a list as text. The typed text is kept as it is, so a half-typed new
 * line, space or comma is not stripped away while the list is being saved.
 */
export function ListInput({
  value,
  onChange,
  by,
  rows,
  label,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  by: keyof typeof SPLIT;
  rows?: number;
  label: string;
}) {
  const [draft, setDraft] = useState(() => value.join(JOIN[by]));
  const parse = (text: string) => text.split(SPLIT[by]).map((part) => part.trim()).filter(Boolean);
  // If the list changed elsewhere (another record was opened), show that list instead.
  const inStep = JSON.stringify(parse(draft)) === JSON.stringify(value);
  const props = {
    "aria-label": label,
    className: "adm-input",
    value: inStep ? draft : value.join(JOIN[by]),
    onChange: (e: { target: { value: string } }) => {
      setDraft(e.target.value);
      onChange(parse(e.target.value));
    },
  };
  return rows ? <textarea rows={rows} {...props} /> : <input type="text" {...props} />;
}

function Text({
  label,
  value,
  onChange,
  rows,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  rows?: number;
}) {
  return (
    <label className="adm-field">
      <span className="adm-label">{label}</span>
      {rows ? (
        <textarea rows={rows} className="adm-input" value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type="text" className="adm-input" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

export function ServiceSeoFields({
  service,
  onChange,
}: {
  service: ServiceItem;
  onChange: (changes: Partial<ServiceItem>) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
      <Text label="Search title (blank = automatic)" value={service.seoTitle ?? ""} onChange={(seoTitle) => onChange({ seoTitle })} />
      <Text label="Search description (blank = automatic)" value={service.seoDescription ?? ""} onChange={(seoDescription) => onChange({ seoDescription })} />
    </div>
  );
}
