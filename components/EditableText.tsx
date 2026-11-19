"use client";
import { useEffect, useRef } from "react";

type Props = {
  as: "h1" | "h2" | "p" | "div" | "figcaption";
  text: string;
  editing: boolean;
  multiline: boolean;
  className?: string;
  style?: React.CSSProperties;
  dataTag: string;
  dataLevel: string;
  onSelect: () => void;
  onStartEdit: () => void;
  onCommit: (text: string) => void;
};

// One block of artboard text. Click selects its level; double-click (or a click
// when already selected) makes it editable. Text is committed to React state on
// blur / Escape / Enter, so it survives font and size changes.
export default function EditableText({ as: Tag, text, editing, multiline, className, style, dataTag, dataLevel, onSelect, onStartEdit, onCommit }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!editing || !el) return;
    const id = requestAnimationFrame(() => {
      el.focus();
      // Put the caret where the user double-clicked (end of the word the browser
      // selected), or at the end of the text if the edit started another way.
      const sel = window.getSelection();
      const inside = sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).endContainer);
      const range = inside ? sel!.getRangeAt(0).cloneRange() : document.createRange();
      if (!inside) range.selectNodeContents(el);
      range.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(range);
    });
    return () => cancelAnimationFrame(id);
  }, [editing]);

  const commit = () => {
    const el = ref.current;
    if (!el) return;
    const next = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!next) { el.textContent = text; onCommit(text); return; } // never leave an empty block
    onCommit(next);
  };

  return (
    <Tag
      ref={ref as never}
      className={className}
      style={style}
      data-tag={dataTag}
      data-level={dataLevel}
      contentEditable={editing}
      suppressContentEditableWarning
      spellCheck={false}
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        if (editing) return;
        onSelect();
      }}
      onDoubleClick={(e: React.MouseEvent) => { e.stopPropagation(); onStartEdit(); }}
      onBlur={() => editing && commit()}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (!editing) return;
        if (e.key === "Escape") { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); }
        if (e.key === "Enter" && (!multiline || !e.shiftKey)) { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); }
      }}
      onPaste={(e: React.ClipboardEvent) => {
        e.preventDefault();
        document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
      }}
    >
      {text}
    </Tag>
  );
}
