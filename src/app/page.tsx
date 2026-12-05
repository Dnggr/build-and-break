import Link from "next/link";
import Stage3D from "@/components/Stage3D";
import ProgressStrip from "@/components/ProgressStrip";

const MODES = [
  { href: "/build", title: "Build Lab", text: "Assemble a PC part by part, then press the power button. It boots, beeps, smokes or explodes.", cta: "Start building" },
  { href: "/learn", title: "Learn the parts", text: "Turn each component around in 3D, see what it does, and take a one-question quiz.", cta: "Open the guide" },
  { href: "/fix", title: "Fix-It missions", text: "Diagnose broken PCs, laptops and printers from their symptoms.", cta: "Take a case" },
];

export default function Home() {
  return (
    <main className="pt-12">
      <section className="rise mx-auto max-w-6xl px-4 pt-14 text-center sm:pt-20">
        <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">Build it. Break it.<br /><span className="glow-text">Fix it.</span></h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-mute">Learn how a computer goes together by building one in 3D. Mistakes are free here.</p>
        <div className="mt-7 flex justify-center gap-3">
          <Link href="/build" className="rounded-full bg-accent px-6 py-3 font-medium text-on transition hover:scale-105 hover:brightness-110 hover:shadow-[0_8px_30px_-6px_var(--accent)]">Start building</Link>
          <Link href="/learn" className="rounded-full px-6 py-3 font-medium text-accent transition hover:bg-accent/10">Learn the parts</Link>
        </div>
        <Stage3D kind="rig" interactive={false} className="mx-auto mt-4 h-[52vh] min-h-80 max-w-4xl" />
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 md:grid-cols-3">
        {MODES.map((m, i) => (
          <Link key={m.href} href={m.href} style={{ "--i": i + 2 } as React.CSSProperties} className="rise card-hover group rounded-3xl border border-line bg-card p-7">
            <h2 className="text-2xl font-semibold tracking-tight">{m.title}</h2>
            <p className="mt-2 text-mute">{m.text}</p>
            <span className="mt-5 inline-block font-medium text-accent">{m.cta} <span className="inline-block transition group-hover:translate-x-1">→</span></span>
          </Link>
        ))}
      </section>

      <ProgressStrip />
    </main>
  );
}
