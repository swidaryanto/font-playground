"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Font } from "@/lib/types";
import s from "./FontSelect.module.css";

type Props = { value: string; fonts: Font[]; onChange: (family: string) => void; width?: number; ariaLabel?: string };

export default function FontSelect({ value, fonts, onChange, width, ariaLabel }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = t ? fonts.filter((f) => f.family.toLowerCase().includes(t)) : fonts;
    return list;
  }, [q, fonts]);

  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (open && !q) listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "center" });
  }, [open, q]);

  const pick = (f: string) => { onChange(f); setOpen(false); setQ(""); };

  return (
    <div className={s.wrap} ref={ref} style={{ width }}>
      <input
        className={s.input}
        aria-label={ariaLabel ?? "Font family"}
        value={open ? q : value}
        placeholder={value}
        onFocus={() => { setOpen(true); setQ(""); }}
        onChange={(e) => { setOpen(true); setQ(e.target.value); }}
        onClick={() => { if (!open) { setOpen(true); setQ(""); } }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && results[0]) pick(results[0].family);
          if (e.key === "Escape") { setOpen(false); (e.target as HTMLInputElement).blur(); }
        }}
      />
      <svg className={s.caret} width="8" height="5" viewBox="0 0 8 5" aria-hidden><path d="M.5.5 4 4 7.5.5" fill="none" stroke="currentColor" /></svg>
      {open && (
        <ul className={s.list} role="listbox" ref={listRef}>
          {results.length === 0 && <li className={s.empty}>No fonts match “{q}”</li>}
          {results.map((f) => (
            <li key={f.family} role="option" aria-selected={f.family === value}
              className={f.family === value ? s.cur : undefined}
              onMouseDown={(e) => { e.preventDefault(); pick(f.family); }}>
              <span>{f.family}</span><span className={s.cat}>{f.category}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
