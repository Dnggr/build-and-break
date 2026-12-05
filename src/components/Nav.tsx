"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { THEMES, useGame } from "@/lib/store";

/** Path, label, and a shorter label for narrow phones. */
const LINKS = [["/build", "Build", "Build"], ["/components", "Components", "Parts"], ["/learn", "Learn", "Learn"], ["/fix", "Fix-It", "Fix"]] as const;
const SWATCH = { pcb: "#e9b949", midnight: "#22d3ee", daylight: "#0071e3", sunset: "#ff7a45" } as const;

export default function Nav() {
  const path = usePathname();
  const theme = useGame((s) => s.theme);
  const muted = useGame((s) => s.muted);
  const { toggleMute, setTheme } = useGame.getState();
  useEffect(() => {
    void useGame.persist.rehydrate();
    // Feeds the pointer position to the .cursor-glow backdrop, at most once per frame.
    // Touch screens hide the glow, so they skip this altogether.
    if (!window.matchMedia("(hover: hover)").matches) return;
    let x = 0, y = 0, raf = 0;
    const paint = () => {
      raf = 0;
      document.documentElement.style.setProperty("--mx", `${x}px`);
      document.documentElement.style.setProperty("--my", `${y}px`);
    };
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-12 border-b border-line bg-card/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-full max-w-6xl items-center gap-0.5 whitespace-nowrap px-3 text-sm sm:gap-1 sm:px-4">
        <Link href="/" className="mr-auto font-display text-base font-bold tracking-wide transition hover:text-accent"><span className="sm:hidden">B<span className="text-accent">&amp;</span>B</span><span className="hidden sm:inline">Build <span className="text-accent">&amp;</span> Break</span></Link>
        {LINKS.map(([href, label, short]) => (
          <Link key={href} href={href} className={`relative px-1.5 py-1.5 font-display font-semibold transition min-[380px]:px-2.5 sm:px-3 ${path === href ? "text-on" : "text-ink/80 hover:text-accent"}`}>
            {path === href && <span className="fade btn absolute inset-0 bg-accent" />}
            <span className="relative"><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{label}</span></span>
          </Link>
        ))}
        {/* Small screens get one swatch that steps through the themes; wider ones get all four. */}
        <button onClick={() => setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length])} aria-label={`Colour theme: ${theme}. Tap to change`}
          className="ml-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line sm:hidden">
          <span className="h-4 w-4 rounded-full ring-2 ring-ink/30" style={{ background: SWATCH[theme] }} />
        </button>
        <div className="ml-1 hidden items-center gap-1.5 rounded-full border border-line px-2 py-1.5 sm:flex" role="group" aria-label="Colour theme">
          {THEMES.map((t) => (
            <button key={t} onClick={() => setTheme(t)} aria-label={`${t} theme`} title={`${t} theme`}
              className={`h-4 w-4 rounded-full transition hover:scale-125 ${theme === t ? "ring-2 ring-ink ring-offset-2 ring-offset-card" : ""}`}
              style={{ background: SWATCH[t] }} />
          ))}
        </div>
        <button onClick={toggleMute} aria-label={muted ? "Turn sound on" : "Turn sound off"} className="grid h-8 w-8 shrink-0 place-items-center rounded-full transition hover:bg-ink/10">
          {muted ? "🔇" : "🔊"}
        </button>
      </nav>
    </header>
  );
}
