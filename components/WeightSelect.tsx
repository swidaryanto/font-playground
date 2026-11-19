"use client";
import { WEIGHT_NAMES, weightsOf } from "@/lib/weights";
import s from "./NumField.module.css";

type Props = { family: string; value: number; onChange: (w: number) => void };

/** Lists only the weights the selected family ships. */
export default function WeightSelect({ family, value, onChange }: Props) {
  const ws = weightsOf(family);
  const single = ws.length === 1;
  return (
    <label className={`${s.fld} ${s.sel} ${single ? s.locked : ""}`} title={single ? `${family} ships one weight` : undefined}>
      <span className={s.l}>Weight</span>
      <select aria-label="Weight" value={value} disabled={single} onChange={(e) => onChange(+e.target.value)}>
        {ws.map((w) => <option key={w} value={w}>{WEIGHT_NAMES[w] ?? w} {w}</option>)}
      </select>
      {!single && <svg className={s.chev} width="8" height="5" viewBox="0 0 8 5" aria-hidden><path d="M.5.5 4 4 7.5.5" fill="none" stroke="currentColor" /></svg>}
    </label>
  );
}
