"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { B, Cable, V3 } from "./models";

const W = 640, H = 360, LINE_EVERY = 0.55;

function draw(ctx: CanvasRenderingContext2D, lines: string[], shown: number, desktop: boolean) {
  ctx.fillStyle = shown > 0 ? "#05090d" : "#020203";
  ctx.fillRect(0, 0, W, H);
  if (shown === 0) return;
  if (desktop) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0e7490"); g.addColorStop(0.55, "#4f46e5"); g.addColorStop(1, "#a21caf");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
    ctx.font = "600 54px system-ui, sans-serif"; ctx.fillText("Welcome", W / 2, H / 2);
    ctx.font = "22px system-ui, sans-serif"; ctx.fillText("Your PC is ready", W / 2, H / 2 + 44);
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(0, H - 34, W, 34);
    return;
  }
  if (lines.length === 1) { // "No signal" style message: a small box in the middle
    ctx.fillStyle = "#1c2530"; ctx.fillRect(W / 2 - 130, H / 2 - 34, 260, 68);
    ctx.fillStyle = "#e5e7eb"; ctx.textAlign = "center"; ctx.font = "28px system-ui, sans-serif";
    ctx.fillText(lines[0], W / 2, H / 2 + 10);
    return;
  }
  ctx.textAlign = "left"; ctx.font = "24px ui-monospace, Menlo, Consolas, monospace";
  lines.slice(0, shown).forEach((line, i) => {
    ctx.fillStyle = /!|No boot/.test(line) ? "#fda4af" : "#9ef0b0";
    ctx.fillText(line, 28, 52 + i * 40);
  });
}

/**
 * A desk monitor beside the case. While `live`, it prints `lines` one at a time;
 * a successful boot ends on a desktop. `port` draws the video cable to the right socket.
 */
export default function Monitor({ x, lines, live, success, port }: { x: number; lines: string[] | null; live: boolean; success: boolean; port: "gpu" | "mobo" | null }) {
  const canvas = useMemo(() => Object.assign(document.createElement("canvas"), { width: W, height: H }), []);
  const texture = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; return t; }, [canvas]);
  const state = useRef({ t: 0, drawn: -1 });
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((three, dt) => {
    const s = state.current, all = lines ?? [];
    s.t = live ? s.t + dt : 0;
    if (live && s.t < all.length * LINE_EVERY + 1) three.invalidate(); // keep drawing while lines are still appearing
    const shown = live ? Math.min(all.length, 1 + Math.floor(s.t / LINE_EVERY)) : 0;
    const desktop = success && live && s.t > all.length * LINE_EVERY + 0.4;
    const key = desktop ? 99 : shown;
    if (key === s.drawn) return;
    s.drawn = key;
    const ctx = canvas.getContext("2d");
    if (ctx && mat.current?.map) { draw(ctx, all, shown, desktop); mat.current.map.needsUpdate = true; }
  });

  const cable = useMemo<V3[] | null>(() => port && [
    [x - 0.2, -1.5, -0.1], [x - 1.3, -2.42, -0.5], [0, -2.42, -0.7], [-2.75, -2.2, -0.2], [-2.5, port === "gpu" ? 0.18 : 1.5, 0.35],
  ], [port, x]);

  return (
    <group>
      <group position={[x, -0.85, 0.3]} rotation={[0, -0.38, 0]}>
        <B s={[3.2, 1.9, 0.09]} c="#1d1d1f" r={0.35} />
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[3.04, 1.71]} />
          <meshBasicMaterial ref={mat} map={texture} toneMapped={false} />
        </mesh>
        <B p={[0, -1.25, -0.08]} s={[0.22, 0.75, 0.08]} c="#c7c9ce" m={0.8} r={0.3} />
        <B p={[0, -1.61, 0.05]} s={[1.3, 0.05, 0.75]} c="#c7c9ce" m={0.8} r={0.3} />
        <B p={[1.45, -0.87, 0.05]} s={[0.05, 0.03, 0.01]} c="#ffffff" e={live ? "#34d399" : undefined} />
      </group>
      {cable && <group key={`${port}${x}`} position={cable[0]}><Cable pts={cable} radius={0.035} color="#3a3a3c" /></group>}
    </group>
  );
}
