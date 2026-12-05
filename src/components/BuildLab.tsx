"use client";
import { useEffect } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ALL_SLOTS, GROUPS, PARTS, Part } from "@/lib/parts";
import { nextHint, WALL_VOLTAGE } from "@/lib/sim";
import { useGame } from "@/lib/store";

const BuildScene = dynamic(() => import("./three/BuildScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-sm text-mute">Loading the workshop…</div>,
});

function PartCard({ part }: { part: Part }) {
  const installedId = useGame((s) => s.installed[part.slot]);
  const selected = useGame((s) => s.selected === part.id);
  const psuSwitch = useGame((s) => s.psuSwitch);
  const { select, install, remove, setSwitch } = useGame.getState();
  const isIn = installedId === part.id;

  return (
    <div
      draggable={!isIn}
      onDragStart={(e) => { e.dataTransfer.setData("text/plain", part.id); select(part.id); }}
      onClick={() => !isIn && select(selected ? null : part.id)}
      className={`rounded-2xl border p-3 transition ${isIn ? "border-transparent bg-paper" : selected ? "border-blue bg-blue/5" : "cursor-pointer border-line bg-white hover:border-black/20"}`}
    >
      <div className="flex items-center gap-3">
        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs ${isIn ? "bg-[#34c759] text-white" : "border border-line text-transparent"}`}>✓</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{part.name}</div>
          <div className="truncate text-xs text-mute">{part.tag}</div>
        </div>
        {isIn && (
          <button onClick={(e) => { e.stopPropagation(); remove(part.slot); }} className="rounded-full px-3 py-1 text-xs font-medium text-blue hover:bg-blue/10">
            Remove
          </button>
        )}
      </div>

      {selected && !isIn && (
        <div className="mt-3">
          <p className="text-sm leading-snug text-ink/80">{part.blurb}</p>
          <button onClick={(e) => { e.stopPropagation(); install(part.id); }} className="mt-3 w-full rounded-full bg-blue py-2.5 text-sm font-medium text-white hover:brightness-110">
            Install
          </button>
        </div>
      )}

      {isIn && part.manualSwitch && (
        <div className="mt-3 rounded-xl bg-white p-3" onClick={(e) => e.stopPropagation()}>
          <div className="mb-2 text-xs text-mute">Voltage switch · your wall outlet gives {WALL_VOLTAGE} V</div>
          <div className="grid grid-cols-2 gap-1 rounded-full bg-paper p-1 text-sm">
            {([115, 230] as const).map((v) => (
              <button key={v} onClick={() => setSwitch(v)} className={`rounded-full py-1.5 font-medium transition ${psuSwitch === v ? "bg-[#ff3b30] text-white" : "text-mute"}`}>
                {v} V
              </button>
            ))}
          </div>
        </div>
      )}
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
          className="absolute inset-x-3 top-3 z-20 mx-auto max-w-md rounded-2xl bg-ink/90 px-4 py-3 text-sm leading-snug text-white shadow-xl backdrop-blur [animation:shake_0.35s]"
        >
          {toast.msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const CONFETTI = ["#0071e3", "#34c759", "#ff9f0a", "#ff375f", "#5e5ce6", "#ffd60a"];

function ResultCard() {
  const phase = useGame((s) => s.phase);
  const o = useGame((s) => s.outcome);
  const gain = useGame((s) => s.gain);
  const back = useGame((s) => s.back);
  const show = phase === "result" && o;
  const good = o?.kind === "success";

  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end justify-center bg-black/15 p-3 sm:items-center">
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
            initial={{ y: 40, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40 }} transition={{ type: "spring", damping: 24, stiffness: 260 }}
            className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className={`text-xs font-semibold uppercase tracking-wide ${good ? "text-[#248a3d]" : "text-[#d70015]"}`}>{good ? "Success" : "Something went wrong"}</div>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight">{o.title}</h2>
            {gain && gain.xp > 0 && (
              <div className="mt-3 inline-block rounded-full bg-blue/10 px-3 py-1 text-xs font-medium text-blue">
                {good ? `+${gain.xp} XP` : `New break discovered · +${gain.xp} XP`}
              </div>
            )}
            {o.screen && (
              <div className="mt-4 rounded-xl bg-[#0b0b0d] p-4 font-mono text-xs leading-relaxed text-[#9ef0b0]">
                {o.screen.map((line) => <div key={line}>{line}</div>)}
              </div>
            )}
            <dl className="mt-4 space-y-3 text-sm leading-snug">
              <div><dt className="font-medium">What happened</dt><dd className="text-mute">{o.what}</dd></div>
              <div><dt className="font-medium">Why</dt><dd className="text-mute">{o.why}</dd></div>
              <div><dt className="font-medium">{good ? "What next" : "How to fix it"}</dt><dd className="text-mute">{o.fix}</dd></div>
            </dl>
            <button onClick={back} className="mt-6 w-full rounded-full bg-blue py-3 font-medium text-white hover:brightness-110">
              {o.kind === "explode" ? "Sweep up and start over" : good ? "Keep experimenting" : "Back to the build"}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function BuildLab() {
  const installed = useGame((s) => s.installed);
  const phase = useGame((s) => s.phase);
  const boom = useGame((s) => s.fx.boom);
  const runId = useGame((s) => s.runId);
  const { power, resetBuild, say, install } = useGame.getState();
  const done = ALL_SLOTS.filter((s) => installed[s]).length;

  return (
    <main className="flex h-dvh flex-col pt-12 md:flex-row">
      <section
        className="relative h-[42dvh] shrink-0 touch-none md:h-auto md:flex-1"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain"); if (id) install(id); }}
      >
        <div className="absolute inset-0"><BuildScene /></div>
        <Toast />
        {boom && <div key={runId} className="pointer-events-none absolute inset-0 bg-white [animation:flash_0.6s_ease-out_forwards]" />}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-center gap-2">
          <button
            onClick={() => say(nextHint(useGame.getState().installed, useGame.getState().psuSwitch))}
            className="pointer-events-auto rounded-full bg-white/90 px-4 py-2.5 text-sm font-medium shadow-md backdrop-blur hover:bg-white"
          >
            Hint
          </button>
          <button
            onClick={power} disabled={phase !== "build"}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-white shadow-lg transition hover:scale-105 disabled:opacity-50"
          >
            <span className="text-base leading-none">⏻</span> {phase === "run" ? "Starting…" : "Power on"}
          </button>
          <button onClick={resetBuild} className="pointer-events-auto rounded-full bg-white/90 px-4 py-2.5 text-sm font-medium shadow-md backdrop-blur hover:bg-white">
            Reset
          </button>
        </div>
      </section>

      <aside className="min-h-0 flex-1 overflow-y-auto border-t border-line bg-white md:w-[380px] md:flex-none md:border-l md:border-t-0">
        <div className="sticky top-0 z-10 border-b border-line bg-white/90 px-4 py-3 backdrop-blur">
          <div className="flex items-baseline justify-between">
            <h1 className="text-lg font-semibold tracking-tight">Parts</h1>
            <span className="text-xs tabular-nums text-mute">{done} of {ALL_SLOTS.length} installed</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-paper">
            <div className="h-full rounded-full bg-blue transition-all" style={{ width: `${(done / ALL_SLOTS.length) * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-mute">Tap a part to read about it, then install it. Tap the glowing spot in the case, or drag the part in.</p>
        </div>
        <div className="space-y-5 p-4 pb-10">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-mute">{g.title}</h2>
              <div className="space-y-2">
                {PARTS.filter((p) => g.slots.includes(p.slot)).map((p) => <PartCard key={p.id} part={p} />)}
              </div>
            </div>
          ))}
        </div>
      </aside>
      <ResultCard />
    </main>
  );
}
