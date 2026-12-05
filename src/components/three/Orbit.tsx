"use client";
import { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { V3 } from "./models";

type Settings = Partial<Pick<OrbitControls,
  "enablePan" | "minDistance" | "maxDistance" | "minPolarAngle" | "maxPolarAngle" | "minAzimuthAngle" | "maxAzimuthAngle" | "autoRotate" | "autoRotateSpeed">>;

/**
 * Drag to turn, pinch or scroll to zoom. Uses three.js's own controls directly, which saves
 * loading a whole helper library for this one job. Becomes the scene's default controls, and
 * asks for a new frame whenever the view moves, so scenes drawn only on demand still respond.
 */
export default function Orbit({ target, ...settings }: Settings & { target?: V3 }) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const set = useThree((s) => s.set);
  const get = useThree((s) => s.get);
  const invalidate = useThree((s) => s.invalidate);
  const ref = useRef<OrbitControls | null>(null);
  const [tx, ty, tz] = target ?? [0, 0, 0];

  useLayoutEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableDamping = true;
    ref.current = controls;
    const redraw = () => invalidate();
    controls.addEventListener("change", redraw);
    const before = get().controls;
    set({ controls });
    return () => { controls.removeEventListener("change", redraw); controls.dispose(); ref.current = null; set({ controls: before }); };
  }, [camera, gl, invalidate, get, set]);

  // Settings are copied on every render, so changing a prop takes effect at once.
  useLayoutEffect(() => { if (ref.current) Object.assign(ref.current, settings); });
  useLayoutEffect(() => { ref.current?.target.set(tx, ty, tz); ref.current?.update(); }, [camera, tx, ty, tz]);

  useFrame(() => ref.current?.update(), -1);
  return null;
}
