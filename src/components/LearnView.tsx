"use client";
import { useState } from "react";
import { TOPICS } from "@/lib/learn";
import { sfx } from "@/lib/sound";
import { useGame } from "@/lib/store";
import Stage3D from "./Stage3D";

export default function LearnView() {
  const [id, setId] = useState(TOPICS[0].id);
  const [picked, setPicked] = useState<number | null>(null);
  const quizzes = useGame((s) => s.quizzes);
  const mark = useGame((s) => s.mark);
  const topic = TOPICS.find((t) => t.id === id)!;
  const right = picked === topic.quiz.answer;

  const pick = (i: number) => {
    setPicked(i);
    if (i === topic.quiz.answer) { sfx.chime(); mark("quizzes", topic.id); } else sfx.deny();
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-16">
      <h1 className="pt-4 text-4xl font-semibold tracking-tight">Learn the parts</h1>
      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {TOPICS.map((t) => (
          <button key={t.id} onClick={() => { setId(t.id); setPicked(null); }}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 ${t.id === id ? "bg-ink text-paper" : "bg-card text-ink border border-line shadow-sm hover:bg-ink/5"}`}>
            {quizzes.includes(t.id) && <span className="mr-1 text-ok">✓</span>}{t.name}
          </button>
        ))}
      </div>

      <div key={topic.id} className="rise mt-4 grid gap-4 md:grid-cols-2">
        <div className="self-start rounded-3xl bg-card border border-line shadow-sm">
          <Stage3D kind={topic.model} className="h-[38vh] min-h-64 touch-none md:h-[460px]" />
          <p className="pb-3 text-center text-xs text-mute">Drag to turn · pinch or scroll to zoom</p>
        </div>
        <div className="space-y-4">
          <div className="rounded-3xl bg-card p-6 border border-line shadow-sm">
            <h2 className="text-2xl font-semibold tracking-tight">{topic.name}</h2>
            <dl className="mt-4 space-y-4 text-sm leading-relaxed">
              <div><dt className="font-medium">What it does</dt><dd className="text-mute">{topic.what}</dd></div>
              <div><dt className="font-medium">How to spot it</dt><dd className="text-mute">{topic.spot}</dd></div>
              <div><dt className="font-medium">Common mistake</dt><dd className="text-mute">{topic.mistake}</dd></div>
            </dl>
          </div>
          <div className="rounded-3xl bg-card p-6 border border-line shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-mute">Quick check</div>
            <p className="mt-2 font-medium">{topic.quiz.q}</p>
            <div className="mt-3 space-y-2">
              {topic.quiz.options.map((opt, i) => {
                const state = picked !== i ? "border-line hover:border-ink/20" : right ? "border-ok bg-ok/10" : "border-bad bg-bad/10";
                return (
                  <button key={opt} onClick={() => pick(i)} disabled={right} className={`block w-full rounded-2xl border px-4 py-3 text-left text-sm transition hover:translate-x-1 ${state}`}>
                    {opt}
                  </button>
                );
              })}
            </div>
            {picked !== null && <p className={`mt-3 text-sm font-medium ${right ? "text-ok" : "text-bad"}`}>{right ? "Correct." : "Not quite. Read the card above and try again."}</p>}
          </div>
        </div>
      </div>
    </main>
  );
}
