"use client";
import { useEffect } from "react";
import Link from "next/link";
import type { SpotInfo } from "@/lib/spots";
import { PinDiagram } from "./guide/PinsGuide";

/**
 * The small card that opens when you click a part or a socket in the Build Lab: what it is,
 * what goes there, its pins and what to watch out for. Esc, the button or a click outside closes it.
 */
export default function SpotCard({ info, onClose, onShow }: { info: SpotInfo; onClose: () => void; onShow: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={info.title} onClick={onClose}
      className="fade fixed inset-0 z-50 flex items-end justify-center bg-black/25 p-3 md:items-center md:justify-start md:pl-10">
      <div onClick={(e) => e.stopPropagation()} className="pop panel max-h-[85dvh] w-full max-w-md overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className={`tag ${info.filled ? "text-ok" : "text-accent"}`}>{info.filled ? "Fitted part" : "Empty · waiting for a part"}</div>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">{info.title}</h2>
          </div>
          <button onClick={onClose} autoFocus aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-mute transition hover:border-accent hover:text-accent">✕</button>
        </div>

        <dl className="mt-4 space-y-3 text-sm leading-relaxed">
          {info.what && <div><dt className="font-display font-semibold">{info.filled ? "What it does" : "What it is"}</dt><dd className="text-ink/80">{info.what}</dd></div>}
          {info.takes && <div><dt className="font-display font-semibold">{info.filled ? "What connects to it" : "What goes here"}</dt><dd className="text-ink/80">{info.takes}</dd></div>}
        </dl>

        {info.pins && (
          <div className="mt-4 rounded-xl border border-line bg-paper/40 p-3">
            <div className="tag text-mute">Its pins · {info.pins.name}</div>
            <div className="mt-1"><PinDiagram d={info.pins.diagram} /></div>
            <p className="mt-1 text-xs leading-relaxed text-mute">{info.pins.rightWay}</p>
          </div>
        )}

        {info.careful && (
          <div className="mt-4 overflow-hidden rounded-xl border border-line">
            <div className="hazard h-1.5" />
            <p className="p-3 text-sm leading-relaxed"><span className="font-semibold text-bad">Be careful! </span><span className="text-ink/80">{info.careful}</span></p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={onShow} className="btn bg-accent px-4 py-2.5 text-sm text-on">{info.filled ? "Show it in the parts list" : "Pick a part for it"}</button>
          {info.pins && <Link href={`/components#pins:${info.pins.id}`} className="btn bg-line px-4 py-2.5 text-sm text-ink">All about its pins</Link>}
          {info.zone && <Link href={`/components#board:${info.zone}`} className="btn bg-line px-4 py-2.5 text-sm text-ink">Motherboard tour</Link>}
        </div>
      </div>
    </div>
  );
}
