import Link from "next/link";
import Stage3D from "@/components/Stage3D";
import { ENDINGS } from "@/lib/sim";

const BREAKS = ENDINGS.filter((e) => e.id !== "success").map((e) => e.label);
const GUIDE = [
  ["parts", "Every part", "What each one is like, what it does and where it lives."],
  ["board", "Motherboard tour", "Tap any area of a real board layout to learn it."],
  ["pins", "Pins and plugs", "Every connector drawn pin by pin, and the right way in."],
  ["safe", "Stay safe", "Dangers to you and to the parts, and how to avoid them."],
] as const;
const STEPS = ["Pick a case and its colours", "Drag in the parts and cables", "Press power and see what happens"];

export default function Home() {
  return (
    <main className="overflow-x-clip pt-12">
      <section className="mx-auto grid max-w-7xl items-center gap-2 px-4 pt-10 md:grid-cols-[1fr_1.1fr] md:pt-16">
        <div>
          <h1 className="font-display text-[clamp(3.2rem,9vw,6.2rem)] font-bold leading-[0.95]">
            <span className="slide block">Build it.</span>
            <span className="slide block" style={{ "--i": 2 } as React.CSSProperties}><span className="glitch" data-text="Break it.">Break it.</span></span>
            <span className="slide block" style={{ "--i": 4 } as React.CSSProperties}>Fix it.</span>
          </h1>
          <p className="slide mt-6 max-w-md text-lg text-mute" style={{ "--i": 6 } as React.CSSProperties}>
            Put a computer together in 3D and press the power button. It boots, beeps, smokes or explodes, and tells you why.
          </p>
          <div className="rise mt-8 flex flex-wrap gap-3" style={{ "--i": 7 } as React.CSSProperties}>
            <Link href="/build" className="btn bg-accent px-7 py-3.5 text-on">Start building</Link>
            <Link href="/learn" className="btn bg-line px-7 py-3.5 text-ink">Learn the parts</Link>
          </div>
        </div>
        <Stage3D data-hero kind="rig" interactive={false} defer poster="/hero-pc.webp" className="h-[46vh] min-h-80 md:h-[68vh]" />
      </section>

      <section aria-label="Ways to break a PC" className="mt-10 border-y border-line bg-card/60">
        <div className="hazard h-1.5" />
        <div className="overflow-hidden py-3">
          <div className="marquee font-display text-sm font-semibold tracking-wide text-mute">
            {[...BREAKS, ...BREAKS].map((label, i) => (
              <span key={i} className="flex items-center gap-6 pr-6"><span>{label}</span><span className="text-bad">✕</span></span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-14 md:grid-cols-3">
        <Link href="/build" className="panel panel-hover grid gap-8 p-8 md:col-span-2 md:row-span-2 lg:grid-cols-2 lg:items-center" style={{ "--cut": "28px" } as React.CSSProperties}>
          <div>
            <h2 className="font-display text-4xl font-bold">Build Lab</h2>
            <p className="mt-3 text-mute">Three cases, {BREAKS.length} ways to get it wrong, and one way to get it right. Every failure explains the real fault behind it.</p>
            <span className="btn mt-8 hidden bg-accent px-6 py-3 text-on lg:inline-block">Open the lab</span>
          </div>
          <div>
            <ol className="space-y-3">
              {STEPS.map((step, i) => (
                <li key={step} className="flex items-center gap-4 rounded-xl border border-line bg-paper/30 p-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent font-display font-bold text-accent">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <span className="btn mt-8 inline-block bg-accent px-6 py-3 text-on lg:hidden">Open the lab</span>
          </div>
        </Link>
        <Link href="/learn" className="panel panel-hover flex flex-col p-7">
          <h2 className="font-display text-2xl font-bold">Learn the parts</h2>
          <p className="mt-2 text-mute">Turn each component around in 3D, see what it does, and answer one question about it.</p>
          <span className="mt-auto pt-5 text-sm font-semibold text-accent">Start learning →</span>
        </Link>
        <Link href="/fix" className="panel panel-hover flex flex-col p-7">
          <h2 className="font-display text-2xl font-bold">Fix-It missions</h2>
          <p className="mt-2 text-mute">Eighteen broken PCs, laptops and printers. Pick up a multimeter, find the fault, then choose the repair.</p>
          <span className="mt-auto pt-5 text-sm font-semibold text-accent">Fix something →</span>
        </Link>
        <div className="panel grid gap-6 p-7 md:col-span-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold">Components guide</h2>
            <p className="mt-2 text-mute">New to computers? Start here. Every part in plain words, a tour of the whole motherboard, what every pin does, and how to stay safe.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {GUIDE.map(([hash, title, text]) => (
              <Link key={hash} href={`/components#${hash}`} className="rounded-xl border border-line bg-paper/30 p-4 transition hover:border-accent">
                <span className="block font-display font-semibold">{title} <span className="text-accent">→</span></span>
                <span className="mt-1 block text-sm text-mute">{text}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
