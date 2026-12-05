"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { fitNote, guideFor, PORTS } from "@/lib/guide";
import { GROUPS, needed, PARTS, Part, partById } from "@/lib/parts";
import { projector } from "@/lib/projector";
import { WALL_VOLTAGE } from "@/lib/sim";
import { sfx } from "@/lib/sound";
import { useGame } from "@/lib/store";

const BuildScene = dynamic(() => import("./three/BuildScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-sm text-mute">Loading the workshop…</div>,
});

const SNAP_RADIUS = 95;
let justDragged = false;

/**
 * Drags a part from the list toward the case. Near its slot the part snaps onto it;
 * letting go there installs it. `immediate` starts at once (touch handle); otherwise
 * the drag starts after a small movement, so a plain click still works.
 */
function startDrag(part: Part, e: React.PointerEvent, immediate: boolean) {
  const g = useGame.getState();
  if (g.phase !== "build" || g.installed[part.slot] === part.id) return;
  const sx = e.clientX, sy = e.clientY;
  const chip = document.getElementById("drag-chip");
  let active = false, near = false;

  const stop = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
  const begin = () => {
    const reason = useGame.getState().why(part.id);
    if (reason) { sfx.deny(); useGame.getState().say(reason); stop(); return false; }
    active = true;
    useGame.getState().setDrag(part.id);
    return true;
  };
  function move(ev: PointerEvent | React.PointerEvent) {
    if (!active) {
      if (!immediate && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
      if (!begin()) return;
    }
    let x = ev.clientX, y = ev.clientY, n: boolean;
    const p = projector.fn?.(part.slot, part.len);
    if (p) {
      n = Math.hypot(x - p.x, y - p.y) < SNAP_RADIUS;
      if (n) { x = p.x; y = p.y; }
    } else {
      // Parts with no spot in the case (the monitor cable) can be dropped anywhere on the case.
      const r = document.getElementById("stage")?.getBoundingClientRect();
      n = !!r && x > r.left && x < r.right && y > r.top && y < r.bottom;
    }
    if (n !== near) { near = n; useGame.getState().setSnap(n); if (n) sfx.tick(); }
    if (chip) chip.style.transform = `translate(${x}px, ${y}px)`;
  }
  function up() {
    stop();
    if (!active) return;
    const s = useGame.getState();
    s.setDrag(null);
    if (near) s.install(part.id);
    justDragged = true;
    setTimeout(() => { justDragged = false; }, 60);
  }
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  if (immediate) move(e);
}

function DragChip() {
  const dragId = useGame((s) => s.dragId);
  const snap = useGame((s) => s.snap);
  const part = partById(dragId);
  return (
    <div id="drag-chip" className="pointer-events-none fixed left-0 top-0 z-[60]" style={{ display: part ? "block" : "none" }}>
      <div className={`-translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium shadow-xl transition-all duration-150 ${snap ? "scale-110 bg-ok text-on" : "bg-accent text-on"}`}>
        {snap ? "Release to install" : part?.name}
      </div>
    </div>
  );
}

const GUIDE_ROWS = [["where", "Where it goes"], ["connects", "What it connects to"], ["match", "How to pick the right one"]] as const;

function PartCard({ part }: { part: Part }) {
  const installed = useGame((s) => s.installed);
  const selected = useGame((s) => s.selected === part.id);
  const psuSwitch = useGame((s) => s.psuSwitch);
  const { select, install, remove, setSwitch } = useGame.getState();
  const isIn = installed[part.slot] === part.id;
  const fit = isIn ? null : fitNote(part, installed);
  const toggle = () => { if (!justDragged) select(selected ? null : part.id); };

  return (
    <div
      onPointerDown={(e) => { if (e.pointerType === "mouse" && e.button === 0) startDrag(part, e, false); }}
      className={`select-none rounded-lg border p-3 transition ${isIn ? "border-ok/40 bg-ok/10" : selected ? "border-accent bg-accent/10" : "cursor-grab border-line bg-paper/60 hover:border-accent/60"}`}
    >
      <div className="flex items-center gap-3">
        {isIn ? (
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ok text-xs text-on">✓</span>
        ) : (
          <span
            onPointerDown={(e) => { if (e.pointerType !== "mouse") { e.stopPropagation(); startDrag(part, e, true); } }}
            className="grid h-7 w-7 shrink-0 touch-none place-items-center rounded-full border border-line text-mute" aria-hidden
          >
            ⠿
          </span>
        )}
        <button onClick={toggle} aria-expanded={selected} className="min-w-0 flex-1 text-left active:!transform-none">
          <span className="block truncate text-sm font-medium">{part.name}</span>
          <span className="block truncate text-xs text-mute">{part.tag}</span>
          {fit && <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${fit.ok ? "bg-ok/15 text-ok" : "bg-bad/15 text-bad"}`}>{fit.ok ? "✓" : "✕"} {fit.text}</span>}
        </button>
        {isIn && part.slot !== "case" ? (
          <button onClick={() => remove(part.slot)} onPointerDown={(e) => e.stopPropagation()} className="rounded-full px-3 py-1 text-xs font-medium text-accent hover:bg-accent/10">
            Remove
          </button>
        ) : (
          <motion.span animate={{ rotate: selected ? 180 : 0 }} className="text-mute" aria-hidden>⌄</motion.span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {selected && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <p className="pt-3 text-sm leading-snug text-ink/80">{part.blurb}</p>
            <dl className="mt-3 space-y-2.5 border-l-2 border-accent/50 pl-3 text-[13px] leading-snug">
              {GUIDE_ROWS.map(([key, title]) => (
                <div key={key}>
                  <dt className="font-display text-[11px] font-semibold uppercase tracking-wider text-accent">{title}</dt>
                  <dd className="text-ink/80">{guideFor(part, installed)[key]}</dd>
                </div>
              ))}
            </dl>
            {!isIn && (
              <button onClick={() => install(part.id)} onPointerDown={(e) => e.stopPropagation()} className="btn mt-3 w-full bg-accent py-2.5 text-sm text-on">
                Install
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {isIn && part.manualSwitch && (
        <div className="mt-3 rounded-xl bg-card p-3" onPointerDown={(e) => e.stopPropagation()}>
          <div className="mb-2 text-xs text-mute">Voltage switch · your wall outlet gives {WALL_VOLTAGE} V</div>
          <div className="grid grid-cols-2 gap-1 rounded-full bg-paper p-1 text-sm">
            {([115, 230] as const).map((v) => (
              <button key={v} onClick={() => setSwitch(v)} aria-pressed={psuSwitch === v} className={`rounded-full py-1.5 font-medium transition ${psuSwitch === v ? "bg-bad text-on" : "text-mute"}`}>
                {v} V
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Category({ group, index }: { group: (typeof GROUPS)[number]; index: number }) {
  const open = useGame((s) => s.openGroup === group.title);
  const installed = useGame((s) => s.installed);
  const toggleGroup = useGame((s) => s.toggleGroup);
  const names = group.slots.map((s) => partById(installed[s])?.name).filter(Boolean);
  const required = needed(installed).filter((s) => group.slots.includes(s));
  const complete = required.length ? required.every((s) => installed[s]) : names.length > 0;
  const optional = !required.length && group.title !== "Case";
  const box = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);
  // The Hint button can open a category that is off screen; bring it into view. Not on first load, when nothing has been asked for.
  useEffect(() => {
    if (open && !wasOpen.current) box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    wasOpen.current = open;
  }, [open]);

  return (
    <div ref={box} className={`panel scroll-mt-20 ${open ? "panel-on" : ""}`} style={{ "--cut": "12px" } as React.CSSProperties}>
      <button onClick={() => toggleGroup(group.title, group.slots)} aria-expanded={open} className="flex w-full items-center gap-3 px-3 py-3 text-left">
        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors ${complete ? "bg-ok text-on" : open ? "bg-accent text-on" : "bg-paper text-mute"}`}>
          {complete ? "✓" : index + 1}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-sm font-semibold tracking-wide">{group.title}</span>
          <span className="block truncate text-xs text-mute">
            {names.length ? names.join(", ") : optional ? "Optional" : "Not installed"}
          </span>
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-mute">⌄</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="space-y-2 px-3 pb-3">
              {PARTS.filter((p) => group.slots.includes(p.slot)).map((p) => <PartCard key={p.id} part={p} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The key to the numbered pins on the motherboard. Tap a row to fly the camera to that socket. */
function BoardMap() {
  const board = useGame((s) => partById(s.installed.mobo));
  const installed = useGame((s) => s.installed);
  const focus = useGame((s) => s.focus);
  const focusSlot = useGame((s) => s.focusSlot);
  if (!board) return (
    <div className="pointer-events-none absolute left-3 top-3 z-10 max-w-[15rem] rounded-xl border border-line bg-card/90 px-3 py-2 text-xs text-mute shadow-md backdrop-blur">
      Install a motherboard to see where everything plugs into it.
    </div>
  );
  return (
    <div className="absolute inset-x-0 top-0 z-10 flex touch-pan-x gap-1.5 overflow-x-auto p-2 [scrollbar-width:none] md:inset-x-auto md:bottom-20 md:left-0 md:w-60 md:touch-pan-y md:flex-col md:gap-1 md:overflow-y-auto md:p-3">
      <div className="hidden px-1 pb-1 font-display text-xs font-semibold uppercase tracking-wider text-mute md:block">{board.name.replace(" motherboard", "")} sockets</div>
      {PORTS.map((port, i) => (
        <button key={port.slot} onClick={() => focusSlot(port.slot)} aria-pressed={focus === port.slot}
          className={`flex shrink-0 items-center gap-2 rounded-lg border bg-card/90 px-2 py-1.5 text-left shadow-sm backdrop-blur transition hover:border-accent ${focus === port.slot ? "border-accent" : "border-line"}`}>
          <span className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-[10px] font-bold ${installed[port.slot] ? "bg-ok text-on" : "bg-accent text-on"}`}>{i + 1}</span>
          <span className="min-w-0">
            <span className="block whitespace-nowrap text-xs font-medium leading-tight">{port.name(board)}</span>
            <span className="hidden text-[11px] leading-tight text-mute md:block">{port.takes}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

const SWATCHES = {
  body: ["Case", ["#f5f5f7", "#2b2d31", "#b9bcc2", "#f4b8c8", "#a8e6cf", "#27406b", "#f5e06e"]],
  glow: ["Lighting", ["#3aa0ff", "#ff375f", "#34d399", "#ff9f0a", "#a78bfa", "#ffffff", "#ff2d2d"]],
  cable: ["Cables", ["#1d1d1f", "#f5f5f7", "#e11d48", "#2563eb", "#f59e0b"]],
} as const;

/** Colour pickers for the case, the lighting and the cables. */
function Colours() {
  const look = useGame((s) => s.look);
  const setLook = useGame((s) => s.setLook);
  const [open, setOpen] = useState(false);
  return (
    <div className={`panel ${open ? "panel-on" : ""}`} style={{ "--cut": "12px" } as React.CSSProperties}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 px-3 py-3 text-left">
        <span className="flex-1 font-display text-sm font-semibold tracking-wide">Colours</span>
        {(["body", "glow", "cable"] as const).map((key) => <span key={key} className="h-4 w-4 rounded-full border border-line" style={{ background: look[key] }} />)}
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-mute">⌄</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="space-y-2.5 px-3 pb-3">
      {(Object.keys(SWATCHES) as (keyof typeof SWATCHES)[]).map((key) => (
        <div key={key} className="flex items-center gap-3">
          <span className="w-16 text-xs text-mute">{SWATCHES[key][0]}</span>
          <div className="flex flex-wrap gap-1.5">
            {SWATCHES[key][1].map((c) => (
              <button key={c} onClick={() => setLook(key, c)} aria-label={`${SWATCHES[key][0]} colour ${c}`} aria-pressed={look[key] === c}
                className={`h-6 w-6 rounded-full border border-line transition hover:scale-125 ${look[key] === c ? "ring-2 ring-accent ring-offset-2 ring-offset-card" : ""}`}
                style={{ background: c }} />
            ))}
          </div>
        </div>
      ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Toast() {
  const toast = useGame((s) => s.toast);
  const clearToast = useGame((s) => s.clearToast);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 4500);
    return () => clearTimeout(t);
  }, [toast, clearToast]);
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
          onClick={clearToast}
          className="absolute inset-x-3 top-3 z-30 mx-auto max-w-md rounded-2xl border border-line bg-card/95 px-4 py-3 text-sm leading-snug shadow-xl backdrop-blur [animation:shake_0.35s]"
        >
          {toast.msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const CONFETTI = ["#22d3ee", "#34d399", "#ff9f0a", "#ff375f", "#a78bfa", "#ffd60a"];

function ResultCard() {
  const phase = useGame((s) => s.phase);
  const o = useGame((s) => s.outcome);
  const isNew = useGame((s) => s.isNew);
  const back = useGame((s) => s.back);
  const show = phase === "result" && o;
  const good = o?.kind === "success";
  useEffect(() => {
    if (!show) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") back(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [show, back]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={o.title} className="fixed inset-0 z-50 flex items-end justify-center bg-black/20 p-3 md:items-center md:justify-start md:pl-10">
          {good && (
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
              {Array.from({ length: 36 }, (_, i) => (
                <span key={i} className="absolute top-0 h-3 w-2 rounded-sm" style={{
                  left: `${(i * 37) % 100}%`, background: CONFETTI[i % CONFETTI.length],
                  animation: `confetti ${2.2 + (i % 5) * 0.4}s ${(i % 9) * 0.12}s linear forwards`,
                }} />
              ))}
            </div>
          )}
          <motion.div
            initial={{ y: 40, scale: 0.95 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40 }} transition={{ type: "spring", damping: 22, stiffness: 260 }}
            className="panel max-h-[85dvh] w-full max-w-md overflow-y-auto p-6"
          >
            <div className={`-mx-6 -mt-6 mb-5 h-2.5 ${good ? "gold-bar" : "hazard"}`} />
            <div className={`text-sm font-medium ${good ? "text-ok" : "text-bad"}`}>{good ? "Success" : "Something went wrong"}</div>
            <h2 className="mt-1 font-display text-3xl font-bold">{o.title}</h2>
            {isNew && !good && <div className="mt-3 inline-block rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">New break added to your collection</div>}
            {o.screen && (
              <div className="mt-4 rounded-xl bg-[#0b0b0d] p-4 font-mono text-xs leading-relaxed text-[#9ef0b0]">
                {o.screen.map((line, i) => <div key={i} className="rise" style={{ "--i": i * 3 } as React.CSSProperties}>{line}</div>)}
              </div>
            )}
            <dl className="mt-4 space-y-3 text-sm leading-snug">
              <div><dt className="font-medium">What happened</dt><dd className="text-mute">{o.what}</dd></div>
              <div><dt className="font-medium">Why</dt><dd className="text-mute">{o.why}</dd></div>
              <div><dt className="font-medium">{good ? "What next" : "How to fix it"}</dt><dd className="text-mute">{o.fix}</dd></div>
            </dl>
            <button onClick={back} autoFocus className="btn mt-6 w-full bg-accent py-3 text-on">
              {o.kind === "explode" ? "Sweep up and start over" : good ? "Keep experimenting" : "Back to the build"}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const LABEL_NAME = { parts: "Parts", ports: "Sockets", off: "No labels" } as const;

export default function BuildLab() {
  const installed = useGame((s) => s.installed);
  const phase = useGame((s) => s.phase);
  const boom = useGame((s) => s.fx.boom);
  const runId = useGame((s) => s.runId);
  const dragging = useGame((s) => !!s.dragId);
  const labelMode = useGame((s) => s.labelMode);
  const { power, resetBuild, hint, cycleLabels } = useGame.getState();
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    if (!confirmReset) return;
    const t = setTimeout(() => setConfirmReset(false), 3000);
    return () => clearTimeout(t);
  }, [confirmReset]);
  const need = needed(installed);
  const done = need.filter((s) => installed[s]).length;
  const building = phase === "build";
  const pill = "pointer-events-auto rounded-full border border-line bg-card/90 px-2.5 py-2.5 text-[13px] font-medium shadow-md backdrop-blur transition hover:border-accent hover:text-accent disabled:opacity-50 min-[380px]:px-3 min-[380px]:text-sm sm:px-4";

  return (
    <main className={`flex h-dvh flex-col pt-12 md:flex-row ${dragging ? "cursor-grabbing" : ""}`}>
      <section id="stage" className="relative h-[42dvh] min-h-[230px] shrink-0 touch-none md:h-auto md:flex-1">
        <div className="absolute inset-0"><BuildScene /></div>
        {labelMode === "ports" && building && <BoardMap />}
        <Toast />
        {boom && <div key={runId} className="pointer-events-none absolute inset-0 bg-white [animation:flash_0.6s_ease-out_forwards]" />}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex items-center justify-center gap-1 px-1.5 min-[380px]:gap-1.5 sm:bottom-3 sm:gap-2">
          <button onClick={hint} disabled={!building} className={pill}>Hint</button>
          <button
            onClick={power} disabled={!building}
            className="power pointer-events-auto flex items-center gap-1.5 whitespace-nowrap rounded-full bg-accent px-3 py-2.5 font-display text-[13px] font-bold min-[380px]:gap-2 min-[380px]:px-4 min-[380px]:text-sm text-on shadow-lg transition hover:scale-105 disabled:opacity-50 sm:px-6"
          >
            <span className="text-base leading-none">⏻</span> {phase === "run" ? "Starting…" : "Power on"}
          </button>
          <button
            onClick={() => { if (confirmReset) { resetBuild(); setConfirmReset(false); } else setConfirmReset(true); }}
            disabled={!building} className={`${pill} whitespace-nowrap ${confirmReset ? "border-bad text-bad" : ""}`}
          >
            {confirmReset ? "Sure?" : "Reset"}
          </button>
          <button onClick={cycleLabels} title="Switch between part names, motherboard sockets and no labels" className={`${pill} whitespace-nowrap ${labelMode !== "off" ? "border-accent text-accent" : ""}`}>
            <span className="hidden sm:inline">Labels: </span>{LABEL_NAME[labelMode]}
          </button>
        </div>
      </section>

      <aside className="min-h-0 flex-1 overflow-y-auto border-t border-line bg-paper/80 backdrop-blur md:w-[380px] md:flex-none md:border-l md:border-t-0">
        <div className="sticky top-0 z-10 border-b border-line bg-card/90 px-4 py-3 backdrop-blur">
          <div className="flex items-baseline justify-between">
            <h1 className="font-display text-lg font-bold">Parts</h1>
            <span className="text-xs tabular-nums text-mute">{done === need.length ? "Ready to power on" : `${done} of ${need.length} needed parts in`}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper">
            <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent2 transition-all duration-500" style={{ width: `${(done / need.length) * 100}%` }} />
          </div>
        </div>
        <div className="space-y-2 p-3 pb-10">
          <p className="px-1 pb-1 text-xs text-mute">Tap a part to see where it goes and what it connects to. Then drag it onto the glowing spot, or press Install. On a phone, drag by the <span aria-hidden>⠿</span> handle.</p>
          <Colours />
          {GROUPS.map((g, i) => <Category key={g.title} group={g} index={i} />)}
        </div>
      </aside>
      <DragChip />
      <ResultCard />
    </main>
  );
}
