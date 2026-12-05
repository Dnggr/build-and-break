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
      <section className="mx-auto max-w-6xl px-4 pt-14 text-center sm:pt-20">
        <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">Build it. Break it.<br /><span className="text-mute">Fix it.</span></h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-mute">Learn how a computer goes together by building one in 3D. Mistakes are free here.</p>
        <div className="mt-7 flex justify-center gap-3">
          <Link href="/build" className="rounded-full bg-blue px-6 py-3 font-medium text-white transition hover:brightness-110">Start building</Link>
          <Link href="/learn" className="rounded-full px-6 py-3 font-medium text-blue transition hover:bg-blue/10">Learn the parts</Link>
        </div>
        <Stage3D kind="rig" interactive={false} className="mx-auto mt-4 h-[52vh] min-h-80 max-w-4xl" />
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 md:grid-cols-3">
        {MODES.map((m) => (
          <Link key={m.href} href={m.href} className="group rounded-3xl bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <h2 className="text-2xl font-semibold tracking-tight">{m.title}</h2>
            <p className="mt-2 text-mute">{m.text}</p>
            <span className="mt-5 inline-block font-medium text-blue">{m.cta} <span className="inline-block transition group-hover:translate-x-1">→</span></span>
          </Link>
        ))}
      </section>

      <ProgressStrip />
    </main>
  );
}
