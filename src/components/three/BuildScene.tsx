"use client";
import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { canInstall, partById } from "@/lib/parts";
import { useGame } from "@/lib/store";
import { PCRig, SceneLights } from "./PCRig";

/** Pulls the camera back on narrow screens so the whole case stays in view. */
function CameraFit() {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  useEffect(() => {
    camera.position.setLength(Math.max(12.5, 7.6 / (0.69 * aspect)));
  }, [camera, aspect]);
  return null;
}

export default function BuildScene() {
  const installed = useGame((s) => s.installed);
  const fx = useGame((s) => s.fx);
  const psuSwitch = useGame((s) => s.psuSwitch);
  const runId = useGame((s) => s.runId);
  const phase = useGame((s) => s.phase);
  const selected = useGame((s) => s.selected);
  const install = useGame((s) => s.install);

  const sel = partById(selected);
  const ghost = sel && phase === "build" && installed[sel.slot] !== sel.id && canInstall(sel, installed).ok ? { slot: sel.slot, big: sel.big } : null;

  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [3, 1.6, 12], fov: 38 }}>
      <SceneLights />
      <CameraFit />
      <PCRig installed={installed} fx={fx} psuSwitch={psuSwitch} runId={runId} ghost={ghost} onGhost={() => sel && install(sel.id)} />
      <OrbitControls
        makeDefault target={[0, -0.25, 0.8]} enablePan={false} minDistance={5} maxDistance={32}
        minPolarAngle={0.5} maxPolarAngle={1.9} minAzimuthAngle={-1.15} maxAzimuthAngle={1.15}
      />
    </Canvas>
  );
}
