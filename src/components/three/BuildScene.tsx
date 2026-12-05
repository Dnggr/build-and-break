"use client";
import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { canInstall, partById, Slot } from "@/lib/parts";
import { projector } from "@/lib/projector";
import { useGame } from "@/lib/store";
import Monitor from "./Monitor";
import { CASES, LookContext } from "./models";
import { PCRig, SceneLights, slotBox } from "./PCRig";

type Controls = { target: THREE.Vector3; update: () => void; addEventListener: (e: string, f: () => void) => void; removeEventListener: (e: string, f: () => void) => void };
const VIEW_DIR = new THREE.Vector3(0.24, 0.13, 1).normalize();

/** Glides the camera to the focused slot, or back out to the whole case. Stops as soon as you move the view yourself. */
function CameraRig({ focus, len, wide, xr, top }: { focus: Slot | null; len?: number; wide: boolean; xr: number; top: number }) {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const controls = useThree((s) => s.controls) as unknown as Controls | null;
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  useEffect(() => {
    const box = focus ? slotBox(focus, len, xr) : null;
    const narrow = Math.max(1, 0.95 / aspect);
    // `wide` frames the case and the monitor together; otherwise a slot close-up or the case alone.
    const cx = (xr - 2.33) / 2, cy = (top - 2.33) / 2 - 0.25;
    const span = Math.max(xr, top) + 5.3; // the case plus breathing room
    const target = box ? new THREE.Vector3(...box.at) : new THREE.Vector3(wide ? cx + 1.9 : cx, cy, 0.8);
    const dist = box ? (Math.max(...box.size) * 1.7 + 3.4) * narrow : wide ? Math.max(span * 1.75, (xr + 8.1) / (0.69 * aspect)) : Math.max(span * 1.64, span / (0.69 * aspect));
    goal.current = { target, pos: target.clone().addScaledVector(VIEW_DIR, dist) };
  }, [focus, len, aspect, wide, xr, top]);

  useEffect(() => {
    if (!controls) return;
    const stop = () => { goal.current = null; };
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener("start", stop);
  }, [controls]);

  useFrame((_, dt) => {
    const g = goal.current;
    if (!g || !controls) return;
    const k = 1 - Math.exp(-dt * 5);
    camera.position.lerp(g.pos, k);
    controls.target.lerp(g.target, k);
    controls.update();
    if (camera.position.distanceTo(g.pos) < 0.02) goal.current = null;
  });
  return null;
}

/** Lets the page ask where a slot is on screen. */
function Projector() {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    projector.fn = (slot, len) => {
      const box = slotBox(slot, len, CASES[partById(useGame.getState().installed.case)?.caseKind ?? "mid"].xr);
      if (!box) return null;
      const v = new THREE.Vector3(...box.at).project(camera);
      const r = gl.domElement.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    };
    return () => { projector.fn = null; };
  }, [camera, gl]);
  return null;
}

export default function BuildScene() {
  const installed = useGame((s) => s.installed);
  const fx = useGame((s) => s.fx);
  const psuSwitch = useGame((s) => s.psuSwitch);
  const runId = useGame((s) => s.runId);
  const phase = useGame((s) => s.phase);
  const selected = useGame((s) => s.selected);
  const focus = useGame((s) => s.focus);
  const snap = useGame((s) => s.snap);
  const install = useGame((s) => s.install);
  const outcome = useGame((s) => s.outcome);
  const labels = useGame((s) => s.labels);
  const look = useGame((s) => s.look);
  const pulse = useGame((s) => s.pulse);

  const sel = partById(selected);
  const ghost = sel && phase === "build" && installed[sel.slot] !== sel.id && canInstall(sel, installed).ok ? { slot: sel.slot, len: sel.len, snap } : null;
  const len = sel?.slot === "gpu" ? sel.len : partById(installed.gpu)?.len;
  const { xr, top } = CASES[partById(installed.case)?.caseKind ?? "mid"];

  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [3, 1.6, 12], fov: 38 }}>
      <SceneLights />
      <CameraRig focus={phase === "build" ? focus : null} len={len} wide={phase !== "build" || focus === "display"} xr={xr} top={top} />
      <Projector />
      <LookContext.Provider value={look}>
      <PCRig pulse={phase === "build" ? pulse : null} installed={installed} fx={fx} psuSwitch={psuSwitch} runId={runId} labels={labels} ghost={ghost} onGhost={() => sel && install(sel.id)} />
      </LookContext.Provider>
      <Monitor
        x={xr + 2.2}
        lines={outcome?.screen ?? null} live={fx.screen} success={outcome?.kind === "success"}
        port={installed.display === "disp-gpu" ? "gpu" : installed.display === "disp-mobo" ? "mobo" : null}
      />
      <OrbitControls
        makeDefault target={[0, -0.25, 0.8]} enablePan={false} minDistance={2.5} maxDistance={40}
        minPolarAngle={0.5} maxPolarAngle={1.9} minAzimuthAngle={-1.15} maxAzimuthAngle={1.15}
      />
    </Canvas>
  );
}
