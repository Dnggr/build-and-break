"use client";
import { useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { COMPONENTS, STORY } from "@/lib/components";
import { ZONES } from "@/lib/board";
import { connectorById } from "@/lib/pins";
import { readHash, setHash, subscribeHash } from "@/lib/hash";
import { sfx } from "@/lib/sound";
import Stage3D from "./Stage3D";
import BoardTour from "./guide/BoardTour";
import PinsGuide from "./guide/PinsGuide";
import SafetyGuide from "./guide/SafetyGuide";

const TABS = [
  ["parts", "Every part"],
  ["board", "Motherboard tour"],
  ["pins", "Pins and plugs"],
  ["safe", "Stay safe"],
] as const;
type Tab = (typeof TABS)[number][0];

/** Where each part shows up on the motherboard map, and which plugs belong to it. */
const LINKS: Record<string, { zone?: string; pins?: string[] }> = {
  case: { pins: ["fpanel", "usb3", "audio"] },
  standoffs: { zone: "holes" },
  ioshield: { zone: "rear" },
  mobo: { zone: "socket", pins: ["atx24", "eps8"] },
  cpu: { zone: "socket", pins: ["socket"] },
  paste: { zone: "socket" },
  cooler: { zone: "cpufan", pins: ["fan4"] },
  ram: { zone: "ram", pins: ["ram"] },
  ssd: { zone: "m2a", pins: ["m2"] },
  sata: { zone: "sata", pins: ["sataData", "sataPower"] },
  gpu: { zone: "pcie16", pins: ["pcie8", "gpu16"] },
  psu: { pins: ["atx24", "eps8", "pcie8", "sataPower"] },
  fans: { zone: "sysfan", pins: ["fan4", "argb5", "rgb12"] },
  cables: { pins: ["atx24", "eps8", "pcie8", "gpu16", "sataPower"] },
  headers: { zone: "fpanel", pins: ["fpanel", "usb2", "usb3", "audio", "fan4"] },
  cards: { zone: "pcie1" },
  monitor: { zone: "rear" },
};

const SECTIONS = [
  ["like", "What is it like?"],
  ["does", "What does it do?"],
  ["where", "Where does it live?"],
  ["plugs", "What plugs into it?"],
  ["choose", "How do you pick the right one?"],
] as const;

export default function ComponentsView() {
  // The address keeps the open tab and item ("#pins:fan4"), so links and refreshes land in the same spot.
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const [rawTab, item = ""] = hash.split(":");
  const tab: Tab = TABS.some(([t]) => t === rawTab) ? (rawTab as Tab) : "parts";
  const top = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const open = (t: Tab, what = "", scroll: "tabs" | "parts" | null = "tabs") => {
    setHash(what ? `${t}:${what}` : t);
    (scroll === "parts" ? top : scroll === "tabs" ? tabs : null)?.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const found = COMPONENTS.findIndex((c) => c.id === item);
  const at = tab === "parts" && found >= 0 ? found : 0;
  const part = COMPONENTS[at];
  const go = (i: number) => { sfx.tick(); open("parts", COMPONENTS[(i + COMPONENTS.length) % COMPONENTS.length].id, "parts"); };
  const link = LINKS[part.id] ?? {};
  const zone = ZONES.find((z) => z.id === link.zone);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-16">
      <h1 className="pt-4 font-display text-4xl font-bold">What is inside a computer?</h1>
      <p className="mt-2 max-w-2xl text-mute">Every part has one job. Here is each part, what it does, where it lives and what plugs into it, in plain words. Then take a tour of the motherboard, learn its pins, and how to stay safe.</p>

      <div ref={tabs} role="tablist" aria-label="Guide sections" className="mt-6 grid scroll-mt-14 grid-cols-2 gap-1.5 sm:flex sm:gap-1">
        {TABS.map(([t, label]) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => { sfx.tick(); open(t, "", null); }}
            className={`btn px-3 py-2.5 text-sm sm:px-5 ${tab === t ? "bg-accent text-on" : "bg-line text-ink hover:text-accent"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "board" && <div className="mt-6"><BoardTour zone={item || ZONES[0].id} onZone={(z) => open("board", z, null)} onPins={(c) => open("pins", c)} /></div>}
      {tab === "pins" && <div className="mt-6"><PinsGuide id={item || "atx24"} onPick={(c) => open("pins", c, null)} /></div>}
      {tab === "safe" && <div className="mt-6"><SafetyGuide /></div>}

      {tab === "parts" && <>
      <section aria-label="How a computer works" className="panel mt-6 p-6">
        <h2 className="font-display text-xl font-bold">How a computer works, in seven steps</h2>
        <ol className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {STORY.map(([title, text], i) => (
            <li key={title} className="flex gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-accent font-display text-sm font-bold text-accent">{i + 1}</span>
              <span className="text-sm leading-relaxed"><span className="block font-semibold">{title}</span><span className="text-mute">{text}</span></span>
            </li>
          ))}
        </ol>
      </section>

      <div ref={top} className="scroll-mt-14 pt-8">
        <h2 className="font-display text-xl font-bold">Pick a part</h2>
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
          {COMPONENTS.map((c, i) => (
            <button key={c.id} onClick={() => go(i)} aria-pressed={c.id === part.id}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${c.id === part.id ? "bg-ink text-paper" : "border border-line bg-card text-ink hover:border-accent"}`}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <article className="mt-4 grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* The model and its words stay in view while you read down the explanation beside them. */}
        <div className="space-y-4 self-start md:sticky md:top-16">
          <div className="panel">
            <Stage3D kind={part.model} className="h-[34vh] min-h-56 touch-none md:h-[400px]" />
            <p className="pb-3 text-center text-xs text-mute">Drag to turn it around. Pinch or scroll to zoom.</p>
          </div>
          <Words key={`w${part.id}`} words={part.words} className="hidden md:block" />
        </div>

        <div key={part.id} className="rise space-y-4">
          <div className="panel p-6">
            <div className="text-sm font-medium text-accent">Part {at + 1} of {COMPONENTS.length} · {part.nick}</div>
            <h2 className="mt-1 font-display text-3xl font-bold">{part.name}</h2>
            <dl className="mt-5 space-y-5 leading-relaxed">
              {SECTIONS.map(([key, title]) => (
                <div key={key}>
                  <dt className="font-display font-semibold">{title}</dt>
                  <dd className="mt-1 text-ink/80">{part[key]}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="panel overflow-hidden p-6">
            <div className="hazard -mx-6 -mt-6 mb-4 h-1.5" />
            <h3 className="font-display font-semibold text-bad">Be careful!</h3>
            <p className="mt-1 leading-relaxed text-ink/80">{part.careful}</p>
          </div>
          <div className="panel p-6">
            <h3 className="font-display font-semibold text-ok">Did you know?</h3>
            <p className="mt-1 leading-relaxed text-ink/80">{part.fact}</p>
          </div>
          {(zone || link.pins) && (
            <div className="panel p-6">
              <h3 className="font-display font-semibold">Look closer</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {zone && <button onClick={() => { sfx.tick(); open("board", zone.id); }} className="btn bg-accent px-4 py-2 text-sm text-on">Find it on the motherboard</button>}
                {link.pins?.map((c) => <button key={c} onClick={() => { sfx.tick(); open("pins", c); }} className="btn bg-line px-4 py-2 text-sm text-ink">Pins: {connectorById(c)?.name}</button>)}
              </div>
            </div>
          )}
          <Words key={`m${part.id}`} words={part.words} className="md:hidden" />
          <div className="flex gap-3">
            <button onClick={() => go(at - 1)} className="btn flex-1 bg-line px-4 py-3 text-ink">← {COMPONENTS[(at - 1 + COMPONENTS.length) % COMPONENTS.length].name}</button>
            <button onClick={() => go(at + 1)} className="btn flex-1 bg-accent px-4 py-3 text-on">{COMPONENTS[(at + 1) % COMPONENTS.length].name} →</button>
          </div>
          <p className="text-sm text-mute">Ready to try it? <Link href="/build" className="font-medium text-accent underline-offset-4 hover:underline">Put these parts together in the Build Lab.</Link></p>
        </div>
      </article>
      </>}
    </main>
  );
}

function Words({ words, className }: { words: [string, string][]; className: string }) {
  return (
    <div className={`rise panel p-5 ${className}`}>
      <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-accent">Words to know</h3>
      <dl className="mt-3 space-y-2 text-sm leading-relaxed">
        {words.map(([word, meaning]) => (
          <div key={word}><dt className="inline font-semibold">{word}: </dt><dd className="inline text-mute">{meaning}</dd></div>
        ))}
      </dl>
    </div>
  );
}
