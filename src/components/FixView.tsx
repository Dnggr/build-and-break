"use client";
import { useState } from "react";
import { Check, Mission, MISSIONS, Tool, TOOLS } from "@/lib/missions";
import { sfx } from "@/lib/sound";
import { useGame } from "@/lib/store";
import Stage3D from "./Stage3D";

const DEVICE = { pc: ["PC", "rig"], laptop: ["Laptop", "laptop"], printer: ["Printer", "printer"] } as const;

/** The instrument's display: the reading you got, and what a healthy one looks like. */
function Lcd({ reading }: { reading: NonNullable<Check["reading"]> }) {
  return (
    <span className="rise mt-2 flex items-end justify-between rounded-md border border-line bg-[#0b0f0c] px-3 py-2 font-mono">
      <span className="text-2xl font-bold tabular-nums text-[#9ef0b0] [text-shadow:0_0_12px_#34d39988]">{reading.value}</span>
      {reading.expect && <span className="text-xs text-[#6f8f7b]">healthy: {reading.expect}</span>}
    </span>
  );
}

function Case({ m, next, onExit }: { m: Mission; next: boolean; onExit: () => void }) {
  const [seen, setSeen] = useState<number[]>([]);
  const [tried, setTried] = useState<number[]>([]);
  const tools = [...new Set(m.checks.map((c) => c.tool ?? "look"))] as Tool[];
  const [tool, setTool] = useState<Tool>(tools[0]);
  const mark = useGame((s) => s.mark);
  const solved = tried.some((i) => m.options[i].correct);

  const choose = (i: number) => {
    if (solved || tried.includes(i)) return;
    setTried([...tried, i]);
    if (m.options[i].correct) { sfx.chime(); mark("missions", m.id); } else sfx.deny();
  };

  return (
    <div className="rise grid gap-4 md:grid-cols-2">
      <div className="space-y-4">
        <div className="panel">
          <Stage3D kind={DEVICE[m.device][1]} className="h-56 touch-none md:h-72" />
        </div>
        <div className="panel p-6">
          <div className="text-sm font-medium text-accent">The complaint</div>
          <h2 className="mt-1 font-display text-2xl font-bold">{m.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-mute">{m.symptom}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="panel p-6">
          <div className="text-sm font-medium text-accent">Investigate</div>
          <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Tools">
            {tools.map((t) => {
              const left = m.checks.filter((c, i) => (c.tool ?? "look") === t && !seen.includes(i)).length;
              return (
                <button key={t} role="tab" aria-selected={tool === t} onClick={() => { sfx.tick(); setTool(t); }}
                  className={`btn px-3 py-2 text-sm ${tool === t ? "bg-accent text-on" : "bg-line text-ink"}`}>
                  {TOOLS[t].name}{left > 0 && <span className="ml-1.5 opacity-70">{left}</span>}
                </button>
              );
            })}
          </div>
          <p key={tool} className="rise mt-3 text-sm text-mute">{TOOLS[tool].how}</p>
          <div className="mt-3 space-y-2">
            {m.checks.map((c, i) => (c.tool ?? "look") !== tool ? null : (
              <button key={c.label} onClick={() => { if (!seen.includes(i)) { sfx.click(); setSeen([...seen, i]); } }}
                className={`block w-full rounded-lg border px-4 py-3 text-left text-sm transition ${seen.includes(i) ? "border-transparent bg-paper" : "border-line hover:border-ink/20"}`}>
                <span className="font-medium">{c.label}</span>
                {seen.includes(i) && c.reading && <Lcd reading={c.reading} />}
                {seen.includes(i) && <span className="rise mt-1 block text-mute">{c.result}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="panel p-6">
          <div className="text-sm font-medium text-accent">Choose the fix</div>
          <div className="mt-3 space-y-2">
            {m.options.map((o, i) => {
              const done = tried.includes(i);
              const style = !done ? "border-line hover:border-ink/20" : o.correct ? "border-ok bg-ok/10" : "border-bad bg-bad/10";
              return (
                <button key={o.label} onClick={() => choose(i)} disabled={solved || done} className={`block w-full rounded-lg border px-4 py-3 text-left text-sm transition ${style}`}>
                  <span className="font-medium">{o.label}</span>
                  {done && <span className="rise mt-1 block text-mute">{o.feedback}</span>}
                </button>
              );
            })}
          </div>
          {solved && (
            <div className="rise mt-4 rounded-2xl bg-accent/10 p-4 text-sm leading-relaxed">
              <div className="font-semibold text-accent">Fixed</div>
              <p className="mt-1 text-ink/80">{m.lesson}</p>
              <button onClick={onExit} className="mt-3 w-full btn bg-accent py-2.5 text-on">{next ? "Next case" : "Back to all cases"}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function FixView() {
  const [open, setOpen] = useState<string | null>(null);
  const done = useGame((s) => s.missions);
  const mission = MISSIONS.find((m) => m.id === open);
  // The next unsolved case after this one, wrapping round to the start.
  const at = MISSIONS.findIndex((m) => m.id === open);
  const upNext = [...MISSIONS.slice(at + 1), ...MISSIONS.slice(0, at)].find((m) => !done.includes(m.id));

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-16">
      <div className="flex items-end justify-between pt-4">
        <h1 className="font-display text-4xl font-bold">Fix-It missions</h1>
        {mission && <button onClick={() => setOpen(null)} className="rounded-full px-4 py-2 text-sm font-medium text-accent hover:bg-accent/10">All cases</button>}
      </div>
      {mission ? (
        <div className="mt-5"><Case key={mission.id} m={mission} next={!!upNext} onExit={() => { setOpen(upNext?.id ?? null); window.scrollTo({ top: 0 }); }} /></div>
      ) : (
        <>
          <p className="mt-2 text-mute">Read the complaint, pick up a tool to investigate, then choose the fix.</p>
          {(["pc", "laptop", "printer"] as const).map((d) => (
            <section key={d} className="mt-8">
              <h2 className="mb-3 font-display text-xl font-bold">{DEVICE[d][0]}</h2>
              <div className="grid gap-3 md:grid-cols-3">
                {MISSIONS.filter((m) => m.device === d).map((m, i) => (
                  <button key={m.id} onClick={() => setOpen(m.id)} style={{ "--i": i } as React.CSSProperties} className="rise panel panel-hover p-6 text-left ">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold">{m.title}</h3>
                      {done.includes(m.id) && <span className="grid h-6 w-6 place-items-center rounded-full bg-ok text-xs text-on">✓</span>}
                    </div>
                    <p className="mt-2 line-clamp-3 text-sm text-mute">{m.symptom}</p>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </main>
  );
}
