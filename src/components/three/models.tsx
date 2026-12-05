"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type V3 = [number, number, number];
type BoxProps = { p?: V3; s: V3; c: string; m?: number; r?: number; e?: string; ei?: number; rot?: V3 };

/** A box. Nearly every part is made of these. */
export function B({ p, s, c, m = 0.1, r = 0.55, e, ei = 1.6, rot }: BoxProps) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} metalness={m} roughness={r} emissive={e ?? "#000000"} emissiveIntensity={e ? ei : 0} />
    </mesh>
  );
}

const SILVER = "#c7c9ce", DARK = "#1d1d1f", WHITE = "#f5f5f7", GLOW = "#3aa0ff";

/** Faces +z. Spins up and down smoothly. */
export function Fan({ r = 0.4, on = false, frame = WHITE }: { r?: number; on?: boolean; frame?: string }) {
  const g = useRef<THREE.Group>(null);
  const speed = useRef(0);
  useFrame((_, dt) => {
    speed.current += ((on ? 24 : 0) - speed.current) * Math.min(1, dt * 1.6);
    if (g.current) g.current.rotation.z -= speed.current * dt;
  });
  return (
    <group>
      <mesh castShadow>
        <torusGeometry args={[r, r * 0.09, 8, 32]} />
        <meshStandardMaterial color={frame} roughness={0.5} />
      </mesh>
      <group ref={g}>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation={[0, 0, (i / 7) * Math.PI * 2]}>
            <mesh position={[r * 0.52, 0, 0]} rotation={[0.5, 0, 0.3]}>
              <boxGeometry args={[r * 0.8, r * 0.3, 0.015]} />
              <meshStandardMaterial color="#e5e5ea" roughness={0.35} />
            </mesh>
          </group>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[r * 0.22, r * 0.22, 0.06, 16]} />
          <meshStandardMaterial color={frame} />
        </mesh>
      </group>
    </group>
  );
}

export function CaseModel({ on = false }: { on?: boolean }) {
  return (
    <group>
      <B p={[0, 0, -0.03]} s={[4.72, 4.72, 0.06]} c="#ececf0" r={0.5} />
      <B p={[0, 2.33, 0.95]} s={[4.72, 0.06, 2]} c={WHITE} r={0.4} />
      <B p={[0, -2.33, 0.95]} s={[4.72, 0.06, 2]} c={WHITE} r={0.4} />
      <B p={[-2.33, 0, 0.95]} s={[0.06, 4.6, 2]} c={WHITE} r={0.4} />
      <B p={[2.36, 0, 0.95]} s={[0.14, 4.72, 2]} c="#ffffff" r={0.3} />
      {[-1.9, 1.9].map((x) => [0.25, 1.65].map((z) => <B key={`${x}${z}`} p={[x, -2.42, z]} s={[0.4, 0.12, 0.3]} c="#aeb0b6" />))}
      <mesh position={[1.9, 2.375, 1.6]}>
        <cylinderGeometry args={[0.09, 0.09, 0.03, 24]} />
        <meshStandardMaterial color={on ? "#ffffff" : "#d1d1d6"} emissive={on ? GLOW : "#000000"} emissiveIntensity={on ? 2.5 : 0} />
      </mesh>
      <group position={[-2.2, 1.25, 0.95]} rotation={[0, Math.PI / 2, 0]}>
        <Fan r={0.5} on={on} />
      </group>
    </group>
  );
}

export function Standoffs() {
  return (
    <group>
      {[-1.1, 0, 1.1].map((x) => [-1.4, 0, 1.4].map((y) => (
        <mesh key={`${x}${y}`} position={[x, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.1, 6]} />
          <meshStandardMaterial color="#d4a843" metalness={0.9} roughness={0.3} />
        </mesh>
      )))}
    </group>
  );
}

export function Motherboard({ accent = "#0071e3", on = false }: { accent?: string; on?: boolean }) {
  return (
    <group>
      <B s={[2.44, 3.05, 0.04]} c="#2a2c31" r={0.7} />
      <B p={[-1.0, 0.95, 0.2]} s={[0.42, 1.1, 0.38]} c={SILVER} m={0.8} r={0.3} />
      <B p={[-0.15, 0.8, 0.035]} s={[0.56, 0.56, 0.04]} c="#dcdce0" m={0.5} />
      <B p={[-0.15, 0.8, 0.04]} s={[0.42, 0.42, 0.04]} c="#8e8e93" m={0.6} />
      <B p={[-0.15, 1.3, 0.12]} s={[0.9, 0.2, 0.2]} c="#b4b6bc" m={0.7} r={0.35} />
      <B p={[-0.62, 0.8, 0.12]} s={[0.2, 0.75, 0.2]} c="#b4b6bc" m={0.7} r={0.35} />
      {[0.55, 0.68, 0.81, 0.94].map((x, i) => <B key={x} p={[x, 0.75, 0.05]} s={[0.06, 1.38, 0.07]} c={i % 2 ? "#0e0e10" : "#55555a"} />)}
      <B p={[1.14, 0.6, 0.09]} s={[0.12, 0.55, 0.14]} c={WHITE} />
      <B p={[-0.7, 1.44, 0.08]} s={[0.26, 0.12, 0.12]} c={WHITE} />
      <B p={[-0.44, 0.18, 0.04]} s={[0.08, 0.24, 0.05]} c="#0e0e10" />
      <B p={[-0.25, -0.2, 0.06]} s={[1.0, 0.07, 0.09]} c="#e5e5ea" />
      <B p={[-0.25, -0.9, 0.06]} s={[1.0, 0.07, 0.09]} c="#55555a" />
      <B p={[0.6, -0.75, 0.07]} s={[0.55, 0.55, 0.1]} c="#b4b6bc" m={0.7} r={0.35} />
      <B p={[0.6, -0.75, 0.125]} s={[0.4, 0.05, 0.012]} c={accent} e={on ? accent : undefined} />
      <B p={[1.0, -1.42, 0.06]} s={[0.3, 0.08, 0.08]} c="#0e0e10" />
      <B p={[-1.19, -0.3, 0.025]} s={[0.04, 2.4, 0.012]} c={accent} e={on ? accent : undefined} />
      <mesh position={[-0.75, -0.55, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.03, 20]} />
        <meshStandardMaterial color={SILVER} metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function Cpu({ hot = false }: { hot?: boolean }) {
  return (
    <group>
      <B s={[0.42, 0.42, 0.03]} c="#3d7a4a" />
      <B p={[0, 0, 0.03]} s={[0.34, 0.34, 0.04]} c={hot ? "#ff453a" : "#d6d6db"} m={hot ? 0.2 : 0.9} r={0.25} e={hot ? "#ff3b30" : undefined} ei={3} />
    </group>
  );
}

export function Paste() {
  return (
    <mesh scale={[0.09, 0.09, 0.03]}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial color="#c2c2c8" roughness={0.9} />
    </mesh>
  );
}

/** Origin is the top face of the CPU. */
export function Cooler({ on = false }: { on?: boolean }) {
  return (
    <group>
      <B p={[0, 0, 0.05]} s={[0.5, 0.5, 0.1]} c="#c98c5a" m={0.9} r={0.3} />
      {Array.from({ length: 9 }, (_, i) => <B key={i} p={[0, -0.44 + i * 0.11, 0.34]} s={[1.0, 0.035, 0.44]} c="#d9dade" m={0.85} r={0.3} />)}
      <B p={[0, 0, 0.58]} s={[1.05, 1.05, 0.03]} c={WHITE} />
      <group position={[0, 0, 0.68]}><Fan r={0.46} on={on} /></group>
    </group>
  );
}

export function Ram({ ddr4 = false, on = false }: { ddr4?: boolean; on?: boolean }) {
  return (
    <group>
      {[-0.13, 0.13].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <B p={[0, 0, 0.14]} s={[0.035, 1.33, 0.3]} c="#1f5a35" />
          <B p={[0, 0, 0.17]} s={[0.07, 1.3, 0.24]} c={ddr4 ? "#3a3a3c" : "#e5e5ea"} m={0.6} r={0.35} />
          <B p={[0, 0, 0.31]} s={[0.05, 1.3, 0.05]} c="#ffffff" e={on ? (ddr4 ? "#ff9f0a" : GLOW) : undefined} />
        </group>
      ))}
    </group>
  );
}

export function Ssd() {
  return (
    <group>
      <B s={[0.8, 0.22, 0.02]} c="#111113" />
      <B p={[-0.05, 0, 0.012]} s={[0.5, 0.16, 0.01]} c={WHITE} />
      <B p={[0.37, 0, 0.015]} s={[0.05, 0.05, 0.03]} c={SILVER} m={0.9} />
    </group>
  );
}

export const gpuLength = (big?: boolean) => (big ? 2.9 : 2.5);

/** Stands on its edge in the slot: length on x, thickness on y, height on z. */
export function Gpu({ big = false, on = false }: { big?: boolean; on?: boolean }) {
  const len = gpuLength(big);
  const fans = big ? [-0.95, 0, 0.95] : [-0.6, 0.6];
  return (
    <group>
      <B s={[len, 0.36, 1.05]} c={big ? "#2c2c2e" : "#e8e8ed"} r={0.4} />
      <B p={[0, 0.195, 0]} s={[len, 0.03, 1.05]} c={big ? "#0e0e10" : "#c7c9ce"} m={0.7} r={0.3} />
      <B p={[-len / 2 - 0.02, 0, 0.04]} s={[0.03, 0.42, 1.2]} c={SILVER} m={0.9} r={0.25} />
      <B p={[-0.15, 0, 0.532]} s={[len * 0.55, 0.07, 0.012]} c="#ffffff" e={on ? (big ? "#ff375f" : GLOW) : undefined} />
      <B p={[len / 2 - 0.5, 0.1, 0.54]} s={[0.3, 0.12, 0.06]} c="#0e0e10" />
      {fans.map((x) => (
        <group key={x} position={[x, -0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <Fan r={0.4} on={on} frame={big ? "#48484a" : WHITE} />
        </group>
      ))}
    </group>
  );
}

export function Psu({ manual = false, on = false, sw = 115 }: { manual?: boolean; on?: boolean; sw?: number }) {
  return (
    <group>
      <B s={[1.5, 0.86, 1.4]} c={manual ? "#8e8e93" : "#232325"} m={0.5} r={0.45} />
      <B p={[0, 0.33, 0.703]} s={[1.5, 0.07, 0.01]} c={manual ? "#636366" : "#d4a843"} m={0.7} />
      <group position={[0.2, -0.05, 0.71]}><Fan r={0.32} on={on} frame={manual ? "#636366" : "#48484a"} /></group>
      {manual && (
        <group position={[-0.55, -0.15, 0.71]}>
          <B s={[0.24, 0.14, 0.02]} c="#1d1d1f" />
          <B p={[sw === 230 ? 0.05 : -0.05, 0, 0.02]} s={[0.1, 0.1, 0.03]} c="#ff3b30" />
        </group>
      )}
    </group>
  );
}

/** A cable drawn through world-space points; the group sits at the first point. */
export function Cable({ pts, radius = 0.04, color = DARK }: { pts: V3[]; radius?: number; color?: string }) {
  const geo = useMemo(() => {
    const [ox, oy, oz] = pts[0];
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x - ox, y - oy, z - oz)));
    return new THREE.TubeGeometry(curve, 40, radius, 8);
  }, [pts, radius]);
  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
}

export function Laptop() {
  return (
    <group rotation={[0.25, -0.5, 0]}>
      <B s={[3, 0.12, 2]} c="#d1d1d6" m={0.7} r={0.3} />
      <B p={[0, 0.065, -0.2]} s={[2.6, 0.01, 1.0]} c="#2c2c2e" />
      <B p={[0, 0.065, 0.65]} s={[0.9, 0.01, 0.5]} c="#bcbcc2" m={0.6} />
      <group position={[0, 0.06, -1]} rotation={[-0.3, 0, 0]}>
        <B p={[0, 0.95, 0]} s={[3, 1.9, 0.07]} c="#d1d1d6" m={0.7} r={0.3} />
        <B p={[0, 0.95, 0.04]} s={[2.8, 1.7, 0.01]} c="#0a2540" e="#0a84ff" ei={0.5} />
      </group>
    </group>
  );
}

export function Printer() {
  return (
    <group rotation={[0.2, -0.5, 0]}>
      <B s={[3, 1.1, 2.2]} c="#f2f2f7" r={0.4} />
      <B p={[0, 0.63, 0]} s={[3, 0.16, 2.2]} c="#dcdce1" r={0.4} />
      <B p={[0, -0.05, 1.105]} s={[2.2, 0.14, 0.02]} c="#1d1d1f" />
      <B p={[0, -0.2, 1.5]} s={[2.1, 0.05, 0.9]} c="#d1d1d6" />
      <B p={[0, -0.16, 1.5]} s={[1.7, 0.012, 0.8]} c="#ffffff" />
      <B p={[0, 1.1, -0.95]} s={[1.7, 1.0, 0.012]} c="#ffffff" rot={[-0.25, 0, 0]} />
      <B p={[1.2, 0.3, 1.105]} s={[0.12, 0.05, 0.02]} c="#34c759" e="#34c759" />
    </group>
  );
}
