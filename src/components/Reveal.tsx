"use client";
import { ReactNode, useEffect, useState } from "react";

/** True while `open`, and for `ms` after it turns false, so the content can animate out before it goes. */
function useLinger(open: boolean, ms: number) {
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  useEffect(() => {
    if (open || !shown) return;
    const t = setTimeout(() => setShown(false), ms);
    return () => clearTimeout(t);
  }, [open, shown, ms]);
  return shown;
}

/**
 * Content that slides open and shut. Done with CSS (see .reveal in globals.css)
 * instead of an animation library, so the pages download less.
 */
export function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  const shown = useLinger(open, 220);
  if (!shown) return null;
  return (
    <div className={`reveal ${open ? "" : "reveal-out"}`}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/** The ⌄ that turns over when its section opens. */
export function Chevron({ open }: { open: boolean }) {
  return <span aria-hidden className={`inline-block text-mute transition-transform duration-200 ${open ? "rotate-180" : ""}`}>⌄</span>;
}
