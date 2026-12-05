"use client";
import { ENDINGS } from "@/lib/sim";
import { useGame } from "@/lib/store";
import { TOPICS } from "@/lib/learn";
import { MISSIONS } from "@/lib/missions";

export default function ProgressStrip() {
  const xp = useGame((s) => s.xp);
  const discovered = useGame((s) => s.discovered);
  const quizzes = useGame((s) => s.quizzes);
  const missions = useGame((s) => s.missions);
  const breaks = ENDINGS.filter((e) => e.id !== "success");
  const stats = [
    ["XP", `${xp}`],
    ["First boot", discovered.includes("success") ? "Done" : "Not yet"],
    ["Breaks found", `${discovered.filter((d) => d !== "success").length} / ${breaks.length}`],
    ["Parts learned", `${quizzes.length} / ${TOPICS.length}`],
    ["Repairs", `${missions.length} / ${MISSIONS.length}`],
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <h2 className="mb-4 text-2xl font-semibold tracking-tight">Your progress</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="text-xs text-mute">{label}</div>
            <div className="mt-1 text-xl font-semibold tabular-nums">{value}</div>
          </div>
        ))}
      </div>
      <h3 className="mb-3 mt-8 text-sm font-medium text-mute">Break collection</h3>
      <div className="flex flex-wrap gap-2">
        {breaks.map((e) => {
          const got = discovered.includes(e.id);
          return (
            <span key={e.id} className={`rounded-full px-3 py-1.5 text-xs ${got ? "bg-ink text-white" : "bg-white text-mute/60 shadow-sm"}`}>
              {got ? e.label : "? ? ?"}
            </span>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-mute">Progress is saved on this device.</p>
    </section>
  );
}
