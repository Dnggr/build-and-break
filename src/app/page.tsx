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
          <p className="tag mb-5 flex items-center gap-3 text-mute"><span className="h-px w-8 bg-accent" />Fig. 01 · Learn PC building in 3D</p>
          <h1 className="font-display text-[clamp(3.2rem,9vw,6.2rem)] font-bold leading-[0.92] tracking-tight">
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
        <Drawing>
          <Stage3D data-hero kind="rig" interactive={false} defer poster="/hero-pc.webp" className="h-[46vh] min-h-80 md:h-[68vh]" />
        </Drawing>
      </section>

      <section aria-label="Ways to break a PC" className="mt-10 border-y border-ink/80 bg-ink text-paper">
        <div className="overflow-hidden py-2.5">
          <div className="marquee tag text-[12px]">
            {[...BREAKS, ...BREAKS].map((label, i) => (
              <span key={i} className="flex items-center gap-5 pr-5"><span className="text-accent">ERR {String((i % BREAKS.length) + 1).padStart(2, "0")}</span><span>{label}</span><span className="opacity-40">/</span></span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-14 md:grid-cols-3">
        <Link href="/build" className="panel panel-hover grid gap-8 p-8 md:col-span-2 md:row-span-2 lg:grid-cols-2 lg:items-center" style={{ "--cut": "28px" } as React.CSSProperties}>
          <div>
            <Num n="01" label="Build Lab" />
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight">Build Lab</h2>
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
          <Num n="02" label="Learn" />
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight">Learn the parts</h2>
          <p className="mt-2 text-mute">Turn each component around in 3D, see what it does, and answer one question about it.</p>
          <span className="mt-auto pt-5 text-sm font-semibold text-accent">Start learning →</span>
        </Link>
        <Link href="/fix" className="panel panel-hover flex flex-col p-7">
          <Num n="03" label="Fix-It" />
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight">Fix-It missions</h2>
          <p className="mt-2 text-mute">Eighteen broken PCs, laptops and printers. Pick up a multimeter, find the fault, then choose the repair.</p>
          <span className="mt-auto pt-5 text-sm font-semibold text-accent">Fix something →</span>
        </Link>
        <div className="panel grid gap-6 p-7 md:col-span-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
          <div>
            <Num n="04" label="Guide" />
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight">Components guide</h2>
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

/** A numbered section mark, like the numbered keys on a piece of hardware. */
function Num({ n, label }: { n: string; label: string }) {
  return (
    <span className="tag inline-flex items-center gap-2 text-mute">
      <span className="grid h-6 min-w-6 place-items-center rounded-md bg-ink px-1 text-[11px] text-paper">{n}</span>{label}
    </span>
  );
}

/** Frames the hero PC like a technical drawing: dimension lines with arrow ends and a title label. */
function Drawing({ children }: { children: React.ReactNode }) {
  return (
    <figure className="relative pb-8 pr-10">
      {children}
      {/* Height, along the right edge. */}
      <div aria-hidden className="pointer-events-none absolute bottom-14 right-3 top-[12%] flex w-5 flex-col items-center text-accent2">
        <span className="h-0 w-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-current" />
        <span className="w-px flex-1 bg-current" />
        <span className="tag absolute top-1/2 -translate-y-1/2 rotate-90 whitespace-nowrap bg-paper px-1.5 text-[10px]">H 445 mm</span>
        <span className="h-0 w-0 border-x-[4px] border-t-[7px] border-x-transparent border-t-current" />
      </div>
      {/* Width, along the bottom. */}
      <div aria-hidden className="pointer-events-none absolute bottom-3 left-[18%] right-16 flex h-5 items-center text-accent2">
        <span className="h-0 w-0 border-y-[4px] border-r-[7px] border-y-transparent border-r-current" />
        <span className="h-px flex-1 bg-current" />
        <span className="tag absolute left-1/2 -translate-x-1/2 whitespace-nowrap bg-paper px-1.5 text-[10px]">W 210 mm</span>
        <span className="h-0 w-0 border-y-[4px] border-l-[7px] border-y-transparent border-l-current" />
      </div>
      <figcaption className="tag absolute left-0 top-2 rounded-md border border-line bg-card/90 px-2 py-1 text-[10px] text-mute">Mid tower · ATX · 15 parts</figcaption>
    </figure>
  );
}
