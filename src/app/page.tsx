import Link from "next/link";
import Stage3D from "@/components/Stage3D";
import { ENDINGS } from "@/lib/sim";

const BREAKS = ENDINGS.filter((e) => e.id !== "success").map((e) => e.label);
const STEPS = ["Pick a case and its colours", "Drag in the parts and cables", "Press power and see what happens"];

export default function Home() {
  return (
    <main className="overflow-x-clip pt-12">
      <section className="mx-auto grid max-w-6xl items-center gap-2 px-4 pt-10 md:grid-cols-[1fr_1.1fr] md:pt-16">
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

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 md:grid-cols-3">
        <Link href="/build" className="panel panel-hover p-8 md:col-span-2 md:row-span-2" style={{ "--cut": "28px" } as React.CSSProperties}>
          <h2 className="font-display text-4xl font-bold">Build Lab</h2>
          <p className="mt-3 max-w-md text-mute">Three cases, {BREAKS.length} ways to get it wrong, and one way to get it right. Every failure explains the real fault behind it.</p>
          <ol className="mt-8 space-y-3">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent font-display font-bold text-accent">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <span className="btn mt-8 inline-block bg-accent px-6 py-3 text-on">Open the lab</span>
        </Link>
        <Link href="/learn" className="panel panel-hover p-7">
          <h2 className="font-display text-2xl font-bold">Learn the parts</h2>
          <p className="mt-2 text-mute">Turn each component around in 3D, see what it does, and answer one question about it.</p>
        </Link>
        <Link href="/components" className="panel panel-hover order-last p-7 md:col-span-3">
          <h2 className="font-display text-2xl font-bold">Components guide</h2>
          <p className="mt-2 max-w-2xl text-mute">New to computers? Start here. Every part explained in plain words: what it is like, what it does, where it lives and what plugs into it.</p>
        </Link>
        <Link href="/fix" className="panel panel-hover p-7">
          <h2 className="font-display text-2xl font-bold">Fix-It missions</h2>
          <p className="mt-2 text-mute">Eighteen broken PCs, laptops and printers. Pick up a multimeter, find the fault, then choose the repair.</p>
        </Link>
      </section>
    </main>
  );
}
