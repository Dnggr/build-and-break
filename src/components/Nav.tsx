"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGame } from "@/lib/store";

const LINKS = [["/build", "Build"], ["/learn", "Learn"], ["/fix", "Fix-It"]] as const;

export default function Nav() {
  const path = usePathname();
  const xp = useGame((s) => s.xp);
  const muted = useGame((s) => s.muted);
  const toggleMute = useGame((s) => s.toggleMute);
  useEffect(() => { void useGame.persist.rehydrate(); }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-12 border-b border-black/5 bg-white/75 backdrop-blur-xl">
      <nav className="mx-auto flex h-full max-w-6xl items-center gap-0.5 whitespace-nowrap px-3 text-sm sm:gap-1 sm:px-4">
        <Link href="/" className="mr-auto font-semibold tracking-tight">Build <span className="text-mute">&amp;</span> Break</Link>
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className={`rounded-full px-2.5 py-1.5 transition sm:px-3 ${path === href ? "bg-ink text-white" : "text-ink/80 hover:bg-black/5"}`}>
            {label}
          </Link>
        ))}
        <span className="ml-1 rounded-full bg-paper px-2.5 py-1 text-xs font-medium tabular-nums text-mute">{xp} XP</span>
        <button onClick={toggleMute} aria-label={muted ? "Turn sound on" : "Turn sound off"} className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/5">
          {muted ? "🔇" : "🔊"}
        </button>
      </nav>
    </header>
  );
}
