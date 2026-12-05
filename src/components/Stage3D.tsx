"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const Showcase = dynamic(() => import("./three/Showcase"), { ssr: false });

/** Weak devices (marked "lite" by the layout script) and people who asked for less motion. */
const noSubscribe = () => () => {};
const wantsStill = () => document.documentElement.classList.contains("lite") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A 3D viewer for one model. The 3D code loads only in the browser, and only once the
 * viewer is near the screen; it stops drawing while scrolled out of view. `defer` also
 * waits until the browser is idle, so the text around it shows up first.
 *
 * `poster` is a still picture of the same view. It shows at once, the live model fades in
 * over it when its first frame is drawn, and on weak devices the picture is all that loads.
 */
export default function Stage3D({ kind, interactive = true, defer = false, poster, className = "", ...rest }:
  { kind: string; interactive?: boolean; defer?: boolean; poster?: string; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [idle, setIdle] = useState(!defer);
  const still = useSyncExternalStore(noSubscribe, () => !!poster && wantsStill(), () => false);
  const [ready, setReady] = useState(false);
  const [posterGone, setPosterGone] = useState(false);

  useEffect(() => {
    if (still) return;
    const el = box.current;
    if (!el) return;
    const watchNear = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { rootMargin: "300px" });
    const watchVisible = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    watchNear.observe(el); watchVisible.observe(el);
    return () => { watchNear.disconnect(); watchVisible.disconnect(); };
  }, [still]);

  useEffect(() => {
    if (idle) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setIdle(true), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(() => setIdle(true), 1200);
    return () => clearTimeout(t);
  }, [idle]);

  // Once the live model has faded in on top, the picture underneath is removed.
  useEffect(() => {
    if (!ready || !poster) return;
    const t = setTimeout(() => setPosterGone(true), 500);
    return () => clearTimeout(t);
  }, [ready, poster]);

  return (
    <div ref={box} className={`relative ${className}`} {...rest}>
      {poster && !posterGone && (
        <Image src={poster} alt="" aria-hidden fill priority unoptimized sizes="(min-width: 768px) 50vw, 100vw" className="pointer-events-none object-contain" />
      )}
      {near && idle && !still && (
        <div className={`absolute inset-0 transition-opacity duration-500 ${!poster || ready ? "opacity-100" : "opacity-0"}`}>
          <Showcase kind={kind} interactive={interactive} active={visible} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
