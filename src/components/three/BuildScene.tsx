"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { addAfterEffect, Canvas, useFrame, useThree } from "@react-three/fiber";
import Orbit from "./Orbit";
import * as THREE from "three";
import { PORTS } from "@/lib/guide";
import { canInstall, GROUPS, partById, Slot, without } from "@/lib/parts";
import { projector } from "@/lib/projector";
import { sfx } from "@/lib/sound";
import { useGame } from "@/lib/store";
import Monitor from "./Monitor";
import { CASES, LookContext, V3 } from "./models";
import { ghostTip, labelsFor, PCRig, portAt, SceneLights, slotBox, spotsFor, WarmShaders } from "./PCRig";
import { spotInfo } from "@/lib/spots";
import SpotCard from "../SpotCard";
import { FrameWatch, useQuality, tuneRenderer } from "./quality";

type Controls = { target: THREE.Vector3; update: () => void; addEventListener: (e: string, f: () => void) => void; removeEventListener: (e: string, f: () => void) => void };
const VIEW_DIR = new THREE.Vector3(0.24, 0.13, 1).normalize();

/** Glides the camera to the focused slot, or back out to the whole case. Stops as soon as you move the view yourself. */
function CameraRig({ focus, len, wide, xr, top }: { focus: Slot | null; len?: number; wide: boolean; xr: number; top: number }) {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const controls = useThree((s) => s.controls) as unknown as Controls | null;
  const invalidate = useThree((s) => s.invalidate);
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  useEffect(() => {
    const box = focus ? slotBox(focus, len, xr, top) : null;
    const narrow = Math.max(1, 0.95 / aspect);
    // `wide` frames the case and the monitor together; otherwise a slot close-up or the case alone.
    const cx = (xr - 2.33) / 2, cy = (top - 2.33) / 2 - 0.25;
    const span = Math.max(xr, top) + 5.3; // the case plus breathing room
    const target = box ? new THREE.Vector3(...box.at) : new THREE.Vector3(wide ? cx + 1.9 : cx, cy, 0.8);
    const dist = box ? (Math.max(...box.size) * 1.7 + 3.4) * narrow : wide ? Math.max(span * 1.75, (xr + 8.1) / (0.69 * aspect)) : Math.max(span * 1.64, span / (0.69 * aspect));
    goal.current = { target, pos: target.clone().addScaledVector(VIEW_DIR, dist) };
    invalidate();
  }, [focus, len, aspect, wide, xr, top, invalidate]);

  useEffect(() => {
    if (!controls) return;
    const stop = () => { goal.current = null; };
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener("start", stop);
  }, [controls]);

  useFrame((three, dt) => {
    const g = goal.current;
    if (!g || !controls) return;
    three.invalidate();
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
      const { xr, top } = CASES[partById(useGame.getState().installed.case)?.caseKind ?? "mid"];
      const box = slotBox(slot, len, xr, top);
      if (!box) return null;
      const v = new THREE.Vector3(...box.at).project(camera);
      const r = gl.domElement.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    };
    const v = new THREE.Vector3();
    projector.point = (at) => {
      v.set(...at).project(camera);
      return v.z > 1 ? null : { x: ((v.x + 1) / 2) * gl.domElement.clientWidth, y: ((1 - v.y) / 2) * gl.domElement.clientHeight };
    };
    return () => { projector.fn = null; projector.point = null; };
  }, [camera, gl]);
  return null;
}

const SMALL = "(max-width: 767px)";
const watchSmall = (cb: () => void) => { const m = window.matchMedia(SMALL); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };

/** The scene is only redrawn when something moves. This asks for one new frame whenever the page state changes. */
function Redraw() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { invalidate(); });
  return null;
}

interface Callout { key: string; at: V3; text: string; pin?: boolean; done?: boolean; warn?: boolean; lift?: boolean }

/**
 * Names and numbers drawn over the 3D view. They are ordinary page elements, moved every
 * frame to follow their spot in the scene, so they stay sharp and never hide behind a part.
 */
function Callouts({ items }: { items: Callout[] }) {
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(items);
  // Moves each callout to its spot. Runs after every frame the scene draws, and when the list changes.
  // The scene only draws when something moves, so an idle page does no work here at all.
  const place = useRef(() => {
    const els = box.current?.children;
    latest.current.forEach((item, i) => {
      const el = els?.[i] as HTMLElement | undefined, p = projector.point?.(item.at);
      if (!el) return;
      const to = p ? `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)` : "";
      if (el.dataset.to === to) return; // nothing moved: leave the page alone
      el.dataset.to = to;
      el.style.visibility = p ? "visible" : "hidden";
      if (p) el.style.transform = to;
    });
  });
  useLayoutEffect(() => { latest.current = items; place.current(); }, [items]);
  useEffect(() => addAfterEffect(() => place.current()), []);
  return (
    <div ref={box} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {items.map((c) => (
        <div key={c.key} className="invisible absolute left-0 top-0">
          {c.pin ? (
            <span className={`absolute grid h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[10px] font-bold leading-none text-on shadow ring-1 ring-black/30 ${c.done ? "bg-ok" : "bg-accent"}`}>{c.text}</span>
          ) : (
            <span className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center">
              <span className={`whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-tight shadow-sm ${c.warn ? "border-bad bg-card/90 text-bad" : c.lift ? "border-accent bg-accent text-on" : "border-line bg-card/90 text-ink"}`}>{c.text}</span>
              <span className={`h-3 w-px ${c.warn ? "bg-bad" : "bg-accent"}`} />
              <span className={`h-1.5 w-1.5 rounded-full ${c.warn ? "bg-bad" : "bg-accent"}`} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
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
  const labels = useGame((s) => s.labelMode);
  const look = useGame((s) => s.look);
  const pulse = useGame((s) => s.pulse);
  const q = useQuality();
  // A phone has no room for every name at once: it names only what the open category is about, or the main parts when none is.
  const small = useSyncExternalStore(watchSmall, () => window.matchMedia(SMALL).matches, () => false);
  const openGroup = useGame((s) => s.openGroup);

  const sel = partById(selected);
  // The glowing box shows where the selected part goes. It turns red, and stays clickable, when the part cannot go in.
  const board = partById(installed.mobo);
  const pick = sel && phase === "build" && installed[sel.slot] !== sel.id ? sel : null;
  const bad = !!pick && !canInstall(pick, pick.slot === "case" ? installed : without(installed, pick.slot)).ok;
  const ghost = pick ? { slot: pick.slot, len: pick.len, snap, bad } : null;
  const len = sel?.slot === "gpu" ? sel.len : partById(installed.gpu)?.len;
  const { xr, top } = CASES[partById(installed.case)?.caseKind ?? "mid"];

  // Pointing at a part or socket lights it up; clicking it opens a card that explains it.
  const [hover, setHover] = useState<Slot | null>(null);
  const [picked, setPicked] = useState<Slot | null>(null);
  const focusSlot = useGame((s) => s.focusSlot);
  const spots = useMemo(() => (phase === "build" ? spotsFor(installed, xr, top, pick?.slot) : []), [phase, installed, xr, top, pick?.slot]);
  const lit = picked ? null : spots.find((s) => s.slot === hover);
  const litName = lit ? spotInfo(lit.slot, installed).title : "";

  const callouts = useMemo(() => {
    const list: Callout[] = [];
    if (fx.boom || phase === "result") return list;
    if (labels === "parts") {
      const scope = GROUPS.find((g) => g.title === openGroup && g.title !== "Case")?.slots;
      labelsFor(installed, xr, top).forEach(({ text, at, slot, cable }) => { if (!small || (scope ? scope.includes(slot) : !cable)) list.push({ key: text, at, text }); });
    }
    if (labels === "ports" && board && phase === "build") PORTS.forEach((port, i) => list.push({ key: `pin${port.slot}`, at: portAt(port.slot, xr), text: String(i + 1), pin: true, done: !!installed[port.slot] }));
    const tip = pick ? ghostTip(pick.slot, pick.len, xr, top) : null;
    if (tip) {
      const port = PORTS.find((p) => p.slot === pick!.slot);
      list.push({ key: "ghost", at: tip, warn: bad, text: bad ? "Will not go in. Tap the box to see why" : port && board ? port.name(board) : "Goes here" });
    }
    if (lit) list.push({ key: "hover", at: [lit.at[0], lit.at[1] + lit.size[1] / 2, lit.at[2] + lit.size[2] / 2], text: `${litName} · click to learn`, lift: true });
    return list;
  }, [labels, installed, xr, top, board, phase, fx.boom, pick, bad, small, openGroup, lit, litName]);

  return (
    <>
    <Canvas frameloop="demand" shadows={q.shadows && "percentage"} dpr={q.dpr} gl={{ antialias: q.antialias, powerPreference: "high-performance" }} camera={{ position: [3, 1.6, 12], fov: 38 }} onCreated={tuneRenderer}>
      <SceneLights lite={q.lite} />
      <WarmShaders key={String(q.shadows)} />
      <Redraw />
      <FrameWatch onSlow={q.onSlow} />
      <CameraRig focus={phase === "build" ? focus : null} len={len} wide={phase !== "build" || focus === "display"} xr={xr} top={top} />
      <Projector />
      <LookContext.Provider value={look}>
      <PCRig pulse={phase === "build" ? pulse : null} installed={installed} fx={fx} psuSwitch={psuSwitch} runId={runId} ghost={ghost} onGhost={() => sel && install(sel.id)}
        spots={spots.length ? { list: spots, hover: lit?.slot ?? null, onHover: setHover, onPick: (slot) => { sfx.tick(); setHover(null); setPicked(slot); } } : null} />
      </LookContext.Provider>
      <Monitor
        x={xr + 2.2}
        lines={outcome?.screen ?? null} live={fx.screen} success={outcome?.kind === "success"}
        port={installed.display === "disp-gpu" ? "gpu" : installed.display === "disp-mobo" ? "mobo" : null}
      />
      <Orbit
        target={[0, -0.25, 0.8]} enablePan={false} minDistance={2.5} maxDistance={40}
        minPolarAngle={0.5} maxPolarAngle={1.9} minAzimuthAngle={-1.15} maxAzimuthAngle={1.15}
      />
    </Canvas>
    <Callouts items={callouts} />
    {picked && <SpotCard info={spotInfo(picked, installed)} onClose={() => setPicked(null)} onShow={() => { focusSlot(picked); setPicked(null); }} />}
    </>
  );
}
