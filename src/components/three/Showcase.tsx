"use client";
import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import Orbit from "./Orbit";
import * as THREE from "three";
import { FULL_BUILD, PCRig, SceneLights } from "./PCRig";
import { FrameWatch, useQuality, tuneRenderer } from "./quality";
import { Static } from "./Static";
import Monitor from "./Monitor";
import { CaseModel, Cooler, Cpu, Fan, Gpu, Hdd, IoShield, Laptop, Motherboard, Paste, Printer, Psu, Ram, Ssd, Ssd25, Standoffs, WifiCard } from "./models";

const FX_ON = { screen: false, fans: true, hot: false, boom: false, sparks: false, smoke: null };

function Model({ kind }: { kind: string }) {
  switch (kind) {
    case "mobo": return <Motherboard on />;
    case "cpu": return <group><Cpu /><group position={[0, 0, 0.055]}><Paste /></group></group>;
    case "cooler": return <group><Cooler on /><group position={[1.5, 0, 0]}><Cooler on tall /></group></group>;
    case "ram": return <Ram on />;
    case "gpu": return <group rotation={[-0.5, 0, 0]}><Gpu on /></group>;
    case "ssd": return <group><Ssd /><group position={[0, -0.9, 0]} rotation={[Math.PI / 2, 0, 0]}><Hdd /></group></group>;
    case "sata": return <group rotation={[0.9, 0, 0]}><Hdd /><group position={[1.1, 0, 0]}><Ssd25 /></group></group>;
    case "psu": return <Psu manual on sw={230} />;
    case "case": return <group><CaseModel /><group position={[-0.75, 0.55, 0.05]}><Standoffs /></group></group>;
    case "fan": return <Fan r={0.6} on square />;
    case "shield": return <group rotation={[0, 0, Math.PI / 2]}><group rotation={[0, -Math.PI / 2, 0]}><IoShield /></group></group>;
    case "cards": return <group rotation={[1.1, 0, 0]}><WifiCard /><group position={[0.2, 0, 1.1]}><WifiCard sound /></group></group>;
    case "monitor": return <Monitor x={0} lines={["Hello.", "I am the screen.", "I show what the computer is doing."]} live success={false} port={null} />;
    case "laptop": return <Laptop />;
    case "printer": return <Printer />;
    default: return <PCRig installed={FULL_BUILD} fx={FX_ON} />;
  }
}

/** Gentle side-to-side sway, used where the page still needs to scroll under your finger. */
function Sway({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => { t.current += dt; if (g.current) g.current.rotation.y = Math.sin(t.current * 0.45) * 0.55; });
  return <group ref={g}>{children}</group>;
}

/** Frames whatever is inside it, at any screen shape. */
function Fit({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / s.size.height);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  useEffect(() => {
    if (!g.current) return;
    const sphere = new THREE.Box3().setFromObject(g.current).getBoundingSphere(new THREE.Sphere());
    const v = (camera.fov * Math.PI) / 180, h = 2 * Math.atan(Math.tan(v / 2) * aspect);
    const d = (sphere.radius * 0.82) / Math.sin(Math.min(v, h) / 2);
    camera.position.copy(sphere.center).addScaledVector(new THREE.Vector3(0.24, 0.16, 1).normalize(), d);
    camera.lookAt(sphere.center);
    if (controls) { controls.target.copy(sphere.center); controls.update(); }
  }, [camera, aspect, controls]);
  return <group ref={g}>{children}</group>;
}

/** Calls `onReady` once two frames have been drawn, so whatever covers the canvas can step aside. */
function Ready({ onReady }: { onReady?: () => void }) {
  const n = useRef(0);
  useFrame(() => { if (++n.current === 2) onReady?.(); });
  return null;
}

/** `active` false stops drawing altogether, for when the viewer is scrolled out of sight. */
export default function Showcase({ kind, interactive = true, active = true, onReady }: { kind: string; interactive?: boolean; active?: boolean; onReady?: () => void }) {
  const q = useQuality();
  return (
    <Canvas frameloop={active ? "always" : "never"} shadows={kind === "rig" && q.shadows && "percentage"} dpr={q.dpr} gl={{ antialias: q.antialias }} camera={{ position: [2.5, 1.5, 10], fov: 38 }} onCreated={tuneRenderer}>
      <SceneLights lite={q.lite} />
      <FrameWatch onSlow={q.onSlow} />
      <Ready onReady={onReady} />
      <Fit key={kind}>
        {/* The full PC already merges itself part by part; single parts are merged here. */}
        {kind === "rig" ? (interactive ? <Model kind={kind} /> : <Sway><Model kind={kind} /></Sway>) : <Static sig={kind}><Model kind={kind} /></Static>}
      </Fit>
      {interactive && <Orbit enablePan={false} autoRotate autoRotateSpeed={1.2} minPolarAngle={0.4} maxPolarAngle={2.2} />}
    </Canvas>
  );
}
