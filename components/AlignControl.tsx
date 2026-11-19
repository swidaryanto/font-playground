"use client";
import type { Align } from "@/lib/types";
import s from "./AlignControl.module.css";

const OPTIONS: { v: Align; label: string; lines: [number, number][] }[] = [
  { v: "left", label: "Align left", lines: [[0, 14], [0, 9], [0, 12]] },
  { v: "center", label: "Align center", lines: [[0, 14], [2.5, 11.5], [1, 13]] },
  { v: "right", label: "Align right", lines: [[0, 14], [5, 14], [2, 14]] },
  { v: "justify", label: "Justify", lines: [[0, 14], [0, 14], [0, 14]] },
];

export default function AlignControl({ value, onChange }: { value: Align; onChange: (a: Align) => void }) {
  return (
    <div className={s.seg} role="radiogroup" aria-label="Text alignment">
        {OPTIONS.map((o) => (
          <button key={o.v} role="radio" aria-checked={value === o.v} aria-label={o.label} title={o.label}
            className={value === o.v ? s.on : undefined} onClick={() => onChange(o.v)}>
            <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden>
              {o.lines.map(([a, b], i) => <line key={i} x1={a} x2={b} y1={0.5 + i * 4.5} y2={0.5 + i * 4.5} stroke="currentColor" />)}
            </svg>
          </button>
        ))}
      </div>
  );
}
