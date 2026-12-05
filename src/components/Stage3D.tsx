"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const Showcase = dynamic(() => import("./three/Showcase"), { ssr: false });

/**
 * A 3D viewer for one model. The 3D code loads only in the browser, and only once the
 * viewer is near the screen; it stops drawing while scrolled out of view. `defer` also
 * waits until the browser is idle, so the text around it shows up first.
 */
export default function Stage3D({ kind, interactive = true, defer = false, className = "" }: { kind: string; interactive?: boolean; defer?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [idle, setIdle] = useState(!defer);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watchNear = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { rootMargin: "300px" });
    const watchVisible = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    watchNear.observe(el); watchVisible.observe(el);
    return () => { watchNear.disconnect(); watchVisible.disconnect(); };
  }, []);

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

  return (
    <div ref={box} className={`relative ${className}`}>
      {near && idle && (
        <div className="fade absolute inset-0">
          <Showcase kind={kind} interactive={interactive} active={visible} />
        </div>
      )}
    </div>
  );
}
