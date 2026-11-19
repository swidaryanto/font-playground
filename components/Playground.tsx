"use client";
import { useEffect, useMemo, useState } from "react";
import { loadFont } from "@/lib/loadFont";
import { byFamily, fonts, nearestWeight, weightsInUse } from "@/lib/weights";
import { suggestBodyFonts } from "@/lib/pairings";
import { levelsToCss } from "@/lib/css";
import type { Block, Level, LevelId } from "@/lib/types";
import EditableText from "./EditableText";
import FontSelect from "./FontSelect";
import NumField from "./NumField";
import WeightSelect from "./WeightSelect";
import AlignControl from "./AlignControl";
import ToolStrip, { type Tool } from "./ToolStrip";
import s from "./Playground.module.css";


const INITIAL: Level[] = [
  { id: "eyebrow", tag: "E", name: "Eyebrow", selector: ".eyebrow", fallback: "sans-serif", family: "Inter", weight: 600, size: 14, leading: 1.3, tracking: 12, uppercase: true, align: "left" },
  { id: "h1", tag: "H1", name: "Heading 1", selector: "h1", fallback: "serif", family: "Instrument Serif", weight: 400, size: 64, leading: 1.05, tracking: -2, align: "left" },
  { id: "intro", tag: "P", name: "Intro", selector: ".intro", fallback: "serif", family: "Source Serif 4", weight: 400, size: 24, leading: 1.5, tracking: 0, align: "left" },
  { id: "meta", tag: "M", name: "Meta", selector: ".byline", fallback: "sans-serif", family: "Inter", weight: 400, size: 14, leading: 1.4, tracking: 0, align: "left" },
  { id: "h2", tag: "H2", name: "Heading 2", selector: "h2", fallback: "serif", family: "Instrument Serif", weight: 400, size: 38, leading: 1.15, tracking: -1, align: "left" },
  { id: "body", tag: "P", name: "Body", selector: "p", fallback: "serif", family: "Source Serif 4", weight: 400, size: 19, leading: 1.65, tracking: 0, align: "left" },
  { id: "caption", tag: "C", name: "Caption", selector: "figcaption", fallback: "sans-serif", family: "Inter", weight: 400, size: 15, leading: 1.4, tracking: 0, align: "left" },
];

const INITIAL_BLOCKS: Block[] = [
  { key: "eyebrow", level: "eyebrow", multiline: false, text: "Field notes · Yogyakarta" },
  { key: "title", level: "h1", multiline: false, text: "The man who repaints the city’s street signs" },
  { key: "intro", level: "intro", multiline: true, text: "For eleven years, Pak Harjo has repainted the names of four hundred streets by hand. Nobody asked him to, and most people never notice." },
  { key: "byline", level: "meta", multiline: false, text: "By Septian Widaryanto · 6 min read · Oct 23, 2026" },
  { key: "h2a", level: "h2", multiline: false, text: "Paint that outlasts the rain" },
  { key: "p1", level: "body", multiline: true, text: "He mixes his own enamel, thinned with a little turpentine so it settles into the zinc instead of sitting on top of it. He paints the capitals first, then the lowercase, always left to right, and leaves each sign under a tarp for two days before it goes back on the pole." },
  { key: "p2", level: "body", multiline: true, text: "In 2019 the city replaced a stretch of his work with printed vinyl. Within three rainy seasons the vinyl had peeled away. His letters are still there." },
  { key: "h2b", level: "h2", multiline: false, text: "The alphabet he learned from cinema posters" },
  { key: "p3", level: "body", multiline: true, text: "Before the signs, he painted film posters for the Permata cinema on Jalan Sultan Agung. He still draws a lowercase g the way the posters did, with a small open tail that he says reads better from a moving motorbike." },
  { key: "caption", level: "caption", multiline: true, text: "Jalan Prawirotaman, repainted in 2017. Photo by the author." },
];

const TAG: Record<LevelId, "h1" | "h2" | "p" | "div" | "figcaption"> = { eyebrow: "div", h1: "h1", intro: "p", meta: "div", h2: "h2", body: "p", caption: "figcaption" };

const ZOOM = 0.7;
const fmtTracking = (v: number) => `${v < 0 ? "−" : ""}${Math.abs(v)}`;

export default function Playground() {
  const [levels, setLevels] = useState<Level[]>(INITIAL);
  const [selected, setSelected] = useState<LevelId>("h1");
  const [blocks, setBlocks] = useState<Block[]>(INITIAL_BLOCKS);
  const [editing, setEditing] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const [tool, setTool] = useState<Tool>("select");

  const level = levels.find((l) => l.id === selected)!;
  const get = (id: LevelId) => levels.find((l) => l.id === id)!;
  const update = (patch: Partial<Level>) => setLevels((ls) => ls.map((l) => (l.id === selected ? { ...l, ...patch } : l)));

  const families = useMemo(() => [...new Set(levels.map((l) => l.family))], [levels]);
  const inUse = useMemo(() => weightsInUse(levels), [levels]);
  const loadKey = [...inUse].map(([f, ws]) => `${f}:${ws.join(",")}`).join("|");
  useEffect(() => {
    inUse.forEach((ws, f) => {
      const k = `${f}:${ws.join(",")}`;
      loadFont(f, ws).then(() => setReady((r) => (r[k] ? r : { ...r, [k]: true })));
    });
  }, [loadKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const allReady = [...inUse].every(([f, ws]) => ready[`${f}:${ws.join(",")}`]);

  const suggestions = useMemo(() => suggestBodyFonts(byFamily.get(get("h1").family), fonts), [levels]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { suggestions.forEach((sg) => loadFont(sg.family)); }, [suggestions]);

  const applyBody = (family: string) => setLevels((ls) => ls.map((l) => (l.id === "body" || l.id === "intro" ? { ...l, family, weight: nearestWeight(family, l.weight) } : l)));
  const setFamily = (family: string) => update({ family, weight: nearestWeight(family, level.weight) });

  const styleOf = (id: LevelId): React.CSSProperties => {
    const l = get(id);
    return { fontFamily: `"${l.family}", ${l.fallback}`, fontWeight: l.weight, textAlign: l.align, fontSize: l.size, lineHeight: l.leading, letterSpacing: `${l.tracking / 100}em`, textTransform: l.uppercase ? "uppercase" : undefined };
  };
  const extra: Record<string, string> = { eyebrow: s.kick, intro: s.intro, byline: s.byline, h2b: s.h2b, caption: s.cap };
  const renderBlock = (b: Block) => (
    <EditableText
      key={`${b.key}:${b.text}`}
      as={TAG[b.level]}
      text={b.text}
      multiline={b.multiline}
      editing={editing === b.key}
      dataTag={get(b.level).tag}
      dataLevel={b.level}
      className={[s.hit, tool === "type" ? s.typeTool : "", selected === b.level ? s.selected : "", editing === b.key ? s.editing : "", extra[b.key] ?? ""].join(" ")}
      style={styleOf(b.level)}
      onSelect={() => { if (tool === "type" || selected === b.level) { setSelected(b.level); setEditing(b.key); } else setSelected(b.level); }}
      onStartEdit={() => { setSelected(b.level); setEditing(b.key); }}
      onCommit={(text) => { setBlocks((bs) => bs.map((x) => (x.key === b.key ? { ...x, text } : x))); setEditing(null); }}
    />
  );

  const copyCss = async () => {
    const css = levelsToCss(levels);
    try { await navigator.clipboard.writeText(css); } catch {
      const t = document.createElement("textarea"); t.value = css; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 1600);
  };

  const h1 = get("h1"), body = get("body");
  const docTitle = `Pairing 01 — ${h1.family} / ${body.family}`;

  const sizeField = () => <NumField label="Size" unit="px" value={level.size} step={1} min={8} max={160} onChange={(size) => update({ size })} />;
  const leadField = () => <NumField label="Leading" value={level.leading} step={0.05} min={0.8} max={2.4} onChange={(leading) => update({ leading: +leading.toFixed(2) })} format={(v) => v.toFixed(2)} />;
  const trackField = () => <NumField label="Tracking" unit="%" value={level.tracking} step={0.5} min={-10} max={20} onChange={(tracking) => update({ tracking })} format={fmtTracking} />;

  return (
    <div className={s.app}>

      <header className={s.opts}>
        <span className={s.wm} aria-hidden />
        <span className={s.wmText}>Playground</span>
        <div className={s.sep} />
        <span className={s.docTitle}>{docTitle}</span>
      </header>


      <ToolStrip tool={tool} onChange={setTool} />

      <main className={s.work}>
        <div className={s.paste}>
          <div className={s.boardWrap} style={{ width: 1200 * ZOOM }}>
            <div className={s.blabel}><span>Article</span><span>1200 × 1600 · {Math.round(ZOOM * 100)}%</span></div>
            <div className={s.boardScale} style={{ width: 1200 * ZOOM, height: 1600 * ZOOM }}>
              <article className={s.board} style={{ transform: `scale(${ZOOM})` }}>
                {blocks.slice(0, 5).map(renderBlock)}
                <div className={s.bodyGroup}>{blocks.slice(5, 7).map(renderBlock)}</div>
                {renderBlock(blocks[7])}
                <div className={s.bodyGroup}>{blocks.slice(8, 9).map(renderBlock)}</div>
                {renderBlock(blocks[9])}
              </article>
            </div>
          </div>
        </div>
      </main>

      <aside className={s.panels}>
        <section className={s.pan}>
          <div className={s.ph}><span className={s.title}>Styles</span><span className={s.phNote}>{levels.length}</span></div>
          {levels.map((l) => (
            <button key={l.id} className={`${s.lyr} ${selected === l.id ? s.lyrOn : ""}`} onClick={() => setSelected(l.id)}>
              <b>{l.tag}</b><span className={s.lyrName}>{l.name}</span><span className={s.lyrMeta}>{l.family} · {l.weight} · {l.size}</span>
            </button>
          ))}
        </section>

        <section className={s.pan}>
          <div className={s.ph}><span className={s.title}>Character</span><span className={s.phNote}>{level.name}</span></div>
          <div className={s.pb}>
            <FontSelect value={level.family} fonts={fonts} onChange={setFamily} ariaLabel="Character font family" />
            <div className={s.row}><WeightSelect family={level.family} value={level.weight} onChange={(weight) => update({ weight })} /></div>
            <div className={s.grid2}>
              {sizeField()}{leadField()}{trackField()}
              <AlignControl value={level.align} onChange={(align) => update({ align })} />
            </div>
          </div>
        </section>

        <section className={`${s.pan} ${s.panLast}`}>
          <div className={s.ph}><span className={s.title}>Pairings</span><span className={s.phNote}>for {h1.family}</span></div>
          {suggestions.map((sg) => {
            const cur = body.family === sg.family;
            return (
              <button key={sg.family} className={`${s.pair} ${cur ? s.pairCur : ""}`} onClick={() => applyBody(sg.family)}>
                <span className={s.aa} style={{ fontFamily: `"${sg.family}"` }}>Aa</span>
                <span className={s.pairName}>{sg.family}<span>{cur ? "In use · Body & Intro" : sg.note}</span></span>
                {cur && <span className={s.inUse}>Active</span>}
              </button>
            );
          })}
        </section>
      </aside>

      <footer className={s.status}>
                <span><b>{levels.length}</b> styles · <b>{families.length}</b> fonts · <b>{blocks.length}</b> text blocks</span>
        <span>{allReady ? "All fonts loaded" : "Loading fonts…"}</span>
        <button className={s.copy} onClick={copyCss}>{copied ? "Copied" : "Copy CSS"}</button>
      </footer>
    </div>
  );
}
