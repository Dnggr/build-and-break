"use client";
import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";

type Tier = "low" | "mid" | "high";

/** A rough guess at how strong the device is: little memory or few cores is "low", other phones are "mid". */
function deviceTier(): Tier {
  if (typeof window === "undefined") return "high";
  const nav = navigator as Navigator & { deviceMemory?: number };
  if ((nav.deviceMemory ?? 8) <= 3 || (nav.hardwareConcurrency ?? 8) <= 4) return "low";
  return window.matchMedia("(pointer: coarse)").matches ? "mid" : "high";
}

/**
 * Picks sharpness and shadows to suit the device. `onSlow` goes to <FrameWatch>:
 * if the scene still runs slowly, everything drops one more step.
 */
export function useQuality() {
  const [tier] = useState(deviceTier);
  const [slow, setSlow] = useState(false);
  const low = tier === "low" || slow;
  return {
    lite: low,
    shadows: !low,
    antialias: tier !== "low",
    dpr: (tier === "low" ? (slow ? 0.75 : 1) : slow ? 1 : tier === "mid" ? [1, 1.5] : [1, 1.75]) as number | [number, number],
    onSlow: () => setSlow(true),
  };
}

/** Watches the frame rate while the scene is moving and calls `onSlow` once if it stays under about 24 a second. */
export function FrameWatch({ onSlow }: { onSlow: () => void }) {
  const acc = useRef({ n: 0, t: 0, done: false });
  useFrame((_, dt) => {
    const a = acc.current;
    if (a.done || dt > 0.12) return; // long gaps are pauses, not slow frames
    a.n++; a.t += dt;
    if (a.n < 90) return;
    if (a.t / a.n > 0.042) { a.done = true; onSlow(); }
    a.n = 0; a.t = 0;
  });
  return null;
}

/**
 * Pass to a Canvas's onCreated. In the live site, skips reading back every shader's error log
 * after it is built. That read makes the page wait for the graphics chip, which froze the
 * screen for a moment whenever a new kind of part first appeared.
 */
export function tuneRenderer({ gl }: { gl: { debug: { checkShaderErrors: boolean } } }) {
  if (process.env.NODE_ENV === "production") gl.debug.checkShaderErrors = false;
}
