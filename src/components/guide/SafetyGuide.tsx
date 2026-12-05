import { useState } from "react";
import { DANGERS, ROUTINE } from "@/lib/safety";
import { sfx } from "@/lib/sound";

const FILTERS = [["all", "All dangers"], ["you", "Dangers to you"], ["parts", "Dangers to the parts"]] as const;

export default function SafetyGuide() {
  const [who, setWho] = useState<(typeof FILTERS)[number][0]>("all");
  const list = DANGERS.filter((d) => who === "all" || d.who === who);

  return (
    <section aria-label="Stay safe" className="grid gap-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <div className="panel self-start overflow-hidden p-6 lg:sticky lg:top-16">
        <div className="hazard -mx-6 -mt-6 mb-5 h-1.5" />
        <h2 className="font-display text-2xl font-bold">The safe way to build</h2>
        <p className="mt-1 text-sm text-mute">Do these every time, in this order.</p>
        <ol className="mt-5 space-y-3">
          {ROUTINE.map((step, i) => (
            <li key={step} className="flex gap-3 text-sm leading-relaxed">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-accent font-display text-xs font-bold text-accent">{i + 1}</span>
              <span className="pt-1 text-ink/85">{step}</span>
            </li>
          ))}
        </ol>
        <div className="mt-6 rounded-xl border border-line p-4 text-sm leading-relaxed">
          <span className="font-semibold text-bad">Never</span> <span className="text-mute">means do not do it, ever.</span><br />
          <span className="font-semibold text-accent">Take care</span> <span className="text-mute">means it is fine if you do it the right way.</span>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(([key, label]) => (
            <button key={key} onClick={() => { sfx.tick(); setWho(key); }} aria-pressed={who === key}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${who === key ? "bg-ink text-paper" : "border border-line bg-card hover:border-accent"}`}>
              {label} <span className="opacity-60">{key === "all" ? DANGERS.length : DANGERS.filter((d) => d.who === key).length}</span>
            </button>
          ))}
        </div>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {list.map((d) => (
            <li key={d.id} className="rise panel flex flex-col p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className={`rounded-full px-2.5 py-1 ${d.level === "stop" ? "bg-bad text-white" : "bg-accent text-on"}`}>{d.level === "stop" ? "Never" : "Take care"}</span>
                <span className="rounded-full border border-line px-2.5 py-1 text-mute">{d.who === "you" ? "Can hurt you" : "Can break parts"}</span>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold">{d.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/80">{d.why}</p>
              <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed"><span className="font-semibold text-ok">Stay safe: </span><span className="text-ink/80">{d.safe}</span></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
