"use client";
import { useState } from "react";
import { Mission, MISSIONS } from "@/lib/missions";
import { sfx } from "@/lib/sound";
import { useGame } from "@/lib/store";
import Stage3D from "./Stage3D";

const DEVICE = { pc: ["PC", "rig"], laptop: ["Laptop", "laptop"], printer: ["Printer", "printer"] } as const;

function Case({ m, onExit }: { m: Mission; onExit: () => void }) {
  const [seen, setSeen] = useState<number[]>([]);
  const [tried, setTried] = useState<number[]>([]);
  const award = useGame((s) => s.award);
  const solved = tried.some((i) => m.options[i].correct);
  const xp = Math.max(10, 50 - 15 * tried.filter((i) => !m.options[i].correct).length);

  const choose = (i: number) => {
    if (solved || tried.includes(i)) return;
    setTried([...tried, i]);
    if (m.options[i].correct) { sfx.chime(); award("missions", m.id, xp); } else sfx.deny();
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-4">
        <div className="rounded-3xl bg-white shadow-sm">
          <Stage3D kind={DEVICE[m.device][1]} className="h-56 touch-none md:h-72" />
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-mute">{DEVICE[m.device][0]} · the complaint</div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">{m.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-mute">{m.symptom}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-mute">1 · Investigate</div>
          <div className="mt-3 space-y-2">
            {m.checks.map((c, i) => (
              <button key={c.label} onClick={() => { if (!seen.includes(i)) { sfx.click(); setSeen([...seen, i]); } }}
                className={`block w-full rounded-2xl border px-4 py-3 text-left text-sm transition ${seen.includes(i) ? "border-transparent bg-paper" : "border-line hover:border-black/20"}`}>
                <span className="font-medium">{c.label}</span>
                {seen.includes(i) && <span className="mt-1 block text-mute">{c.result}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-mute">2 · Choose the fix</div>
          <div className="mt-3 space-y-2">
            {m.options.map((o, i) => {
              const done = tried.includes(i);
              const style = !done ? "border-line hover:border-black/20" : o.correct ? "border-[#34c759] bg-[#34c759]/10" : "border-[#ff3b30] bg-[#ff3b30]/10";
              return (
                <button key={o.label} onClick={() => choose(i)} disabled={solved || done} className={`block w-full rounded-2xl border px-4 py-3 text-left text-sm transition ${style}`}>
                  <span className="font-medium">{o.label}</span>
                  {done && <span className="mt-1 block text-mute">{o.feedback}</span>}
                </button>
              );
            })}
          </div>
          {solved && (
            <div className="mt-4 rounded-2xl bg-blue/10 p-4 text-sm leading-relaxed">
              <div className="font-semibold text-blue">Fixed · {xp} XP</div>
              <p className="mt-1 text-ink/80">{m.lesson}</p>
              <button onClick={onExit} className="mt-3 w-full rounded-full bg-blue py-2.5 font-medium text-white hover:brightness-110">Next case</button>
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

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-16">
      <div className="flex items-end justify-between pt-4">
        <h1 className="text-4xl font-semibold tracking-tight">Fix-It missions</h1>
        {mission && <button onClick={() => setOpen(null)} className="rounded-full px-4 py-2 text-sm font-medium text-blue hover:bg-blue/10">All cases</button>}
      </div>
      {mission ? (
        <div className="mt-5"><Case key={mission.id} m={mission} onExit={() => setOpen(null)} /></div>
      ) : (
        <>
          <p className="mt-2 text-mute">Read the complaint, investigate, then choose the fix. Fewer wrong guesses earn more XP.</p>
          {(["pc", "laptop", "printer"] as const).map((d) => (
            <section key={d} className="mt-8">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-mute">{DEVICE[d][0]}</h2>
              <div className="grid gap-3 md:grid-cols-3">
                {MISSIONS.filter((m) => m.device === d).map((m) => (
                  <button key={m.id} onClick={() => setOpen(m.id)} className="rounded-3xl bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold tracking-tight">{m.title}</h3>
                      {done.includes(m.id) && <span className="grid h-6 w-6 place-items-center rounded-full bg-[#34c759] text-xs text-white">✓</span>}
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
