"use client";
import { useState } from "react";
import s from "./NumField.module.css";

type Props = { label: string; value: number; unit?: string; step: number; min: number; max: number; onChange: (v: number) => void; width?: number; format?: (v: number) => string };

export default function NumField({ label, value, unit, step, min, max, onChange, width, format }: Props) {
  const show = format ? format(value) : String(value);
  // null while not editing, so the field always mirrors the current value
  const [draft, setDraft] = useState<string | null>(null);
  const commit = (raw: string) => {
    const n = parseFloat(raw.replace("−", "-"));
    if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, Math.round(n / step) * step)));
    setDraft(null);
  };
  return (
    <label className={s.fld} style={{ width }}>
      <span className={s.l}>{label}</span>
      <input
        aria-label={label}
        value={draft ?? show}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit((e.target as HTMLInputElement).value);
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            const d = (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1);
            onChange(+Math.min(max, Math.max(min, value + d)).toFixed(3));
          }
        }}
      />
      {unit && <span className={s.u}>{unit}</span>}
    </label>
  );
}
