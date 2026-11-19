"use client";
import { useEffect } from "react";
import s from "./ToolStrip.module.css";

export type Tool = "select" | "type";

/** Select (V): click picks a style, click again edits. Type (T): one click edits. */
export default function ToolStrip({ tool, onChange }: { tool: Tool; onChange: (t: Tool) => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /INPUT|SELECT|TEXTAREA/.test(t.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "v" || e.key === "V") onChange("select");
      if (e.key === "t" || e.key === "T") onChange("type");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onChange]);
  return (
    <nav className={s.strip} aria-label="Tools">
      <button aria-pressed={tool === "select"} title="Select (V)" aria-label="Select tool" className={tool === "select" ? s.on : undefined} onClick={() => onChange("select")}>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M2.5 1.5v10l2.8-2.6 1.9 4.1 1.6-.7-1.9-4.1 3.8-.2z" fill="none" stroke="currentColor" strokeLinejoin="round" /></svg>
      </button>
      <button aria-pressed={tool === "type"} title="Type (T)" aria-label="Type tool" className={tool === "type" ? s.on : undefined} onClick={() => onChange("type")}>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M2 3V1.5h10V3M7 1.5v11M5 12.5h4" fill="none" stroke="currentColor" /></svg>
      </button>
    </nav>
  );
}
