"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { COMPONENTS, STORY } from "@/lib/components";
import { sfx } from "@/lib/sound";
import Stage3D from "./Stage3D";

const SECTIONS = [
  ["like", "What is it like?"],
  ["does", "What does it do?"],
  ["where", "Where does it live?"],
  ["plugs", "What plugs into it?"],
  ["choose", "How do you pick the right one?"],
] as const;

export default function ComponentsView() {
  const [id, setId] = useState(COMPONENTS[0].id);
  const top = useRef<HTMLDivElement>(null);
  const at = COMPONENTS.findIndex((c) => c.id === id);
  const part = COMPONENTS[at];
  const go = (i: number) => {
    sfx.tick();
    setId(COMPONENTS[(i + COMPONENTS.length) % COMPONENTS.length].id);
    top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-16">
      <h1 className="pt-4 font-display text-4xl font-bold">What is inside a computer?</h1>
      <p className="mt-2 max-w-2xl text-mute">Every part has one job. Here is each part, what it does, where it lives and what plugs into it, in plain words.</p>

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
            <button key={c.id} onClick={() => go(i)} aria-pressed={c.id === id}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${c.id === id ? "bg-ink text-paper" : "border border-line bg-card text-ink hover:border-accent"}`}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <article className="mt-4 grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-[auto_1fr]">
        <div className="panel self-start md:col-start-1 md:row-start-1">
            <Stage3D kind={part.model} className="h-[34vh] min-h-56 touch-none md:h-[400px]" />
            <p className="pb-3 text-center text-xs text-mute">Drag to turn it around. Pinch or scroll to zoom.</p>
        </div>
        {/* On a phone the words come last, after the explanation; on a wide screen they sit under the model. */}
        <div key={`w${part.id}`} className="rise panel order-last self-start p-5 md:order-none md:col-start-1 md:row-start-2">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-accent">Words to know</h3>
            <dl className="mt-3 space-y-2 text-sm leading-relaxed">
              {part.words.map(([word, meaning]) => (
                <div key={word}><dt className="inline font-semibold">{word}: </dt><dd className="inline text-mute">{meaning}</dd></div>
              ))}
            </dl>
        </div>

        <div key={part.id} className="rise space-y-4 md:col-start-2 md:row-span-2 md:row-start-1">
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
          <div className="flex gap-3">
            <button onClick={() => go(at - 1)} className="btn flex-1 bg-line px-4 py-3 text-ink">← {COMPONENTS[(at - 1 + COMPONENTS.length) % COMPONENTS.length].name}</button>
            <button onClick={() => go(at + 1)} className="btn flex-1 bg-accent px-4 py-3 text-on">{COMPONENTS[(at + 1) % COMPONENTS.length].name} →</button>
          </div>
          <p className="text-sm text-mute">Ready to try it? <Link href="/build" className="font-medium text-accent underline-offset-4 hover:underline">Put these parts together in the Build Lab.</Link></p>
        </div>
      </article>
    </main>
  );
}
