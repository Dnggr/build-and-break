"use client";
import { createContext, useContext, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CaseKind } from "@/lib/parts";
import { LOOK0 } from "@/lib/store";

export type V3 = [number, number, number];
type BoxProps = { p?: V3; s: V3; c: string; m?: number; r?: number; e?: string; ei?: number; rot?: V3 };

/** The colours the user picked for the case, the lighting and the cables. */
export const LookContext = createContext(LOOK0);

/** A box. Nearly every part is made of these. */
export function B({ p, s, c, m = 0.1, r = 0.55, e, ei = 1.6, rot }: BoxProps) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} metalness={m} roughness={r} emissive={e ?? "#000000"} emissiveIntensity={e ? ei : 0} />
    </mesh>
  );
}

/** A cylinder standing along z (out of the board). */
function Cyl({ p, r, h, c, m = 0.6, seg = 12 }: { p: V3; r: number; h: number; c: string; m?: number; seg?: number }) {
  return (
    <mesh position={p} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[r, r, h, seg]} />
      <meshStandardMaterial color={c} metalness={m} roughness={0.35} />
    </mesh>
  );
}

const SILVER = "#c7c9ce", STEEL = "#b4b6bc", DARK = "#1d1d1f", BLACK = "#0e0e10", WHITE = "#f5f5f7", GOLD = "#d4a843", COPPER = "#c98c5a";

/** Faces +z. Spins up and down smoothly; the ring lights up while running. */
export function Fan({ r = 0.4, on = false, frame = WHITE }: { r?: number; on?: boolean; frame?: string }) {
  const { glow } = useContext(LookContext);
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
      <mesh position={[0, 0, 0.012]}>
        <torusGeometry args={[r * 0.9, r * 0.025, 6, 32]} />
        <meshStandardMaterial color="#ffffff" emissive={on ? glow : "#000000"} emissiveIntensity={on ? 2.2 : 0} />
      </mesh>
      {[0, 1, 2, 3].map((i) => <B key={i} p={[0, 0, -0.02]} s={[r * 1.9, r * 0.05, 0.02]} c={frame} rot={[0, 0, (i * Math.PI) / 4]} />)}
      <group ref={g}>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation={[0, 0, (i / 7) * Math.PI * 2]}>
            <mesh position={[r * 0.52, 0, 0]} rotation={[0.5, 0, 0.3]}>
              <boxGeometry args={[r * 0.8, r * 0.3, 0.015]} />
              <meshStandardMaterial color="#e5e5ea" roughness={0.35} />
            </mesh>
          </group>
        ))}
        <Cyl p={[0, 0, 0]} r={r * 0.22} h={0.06} c={frame} m={0.1} seg={16} />
        <Cyl p={[0, 0, 0.032]} r={r * 0.13} h={0.005} c={SILVER} m={0.9} seg={16} />
      </group>
    </group>
  );
}

/** Inside size of each case. The rear wall (x = -2.33) and the floor (y = -2.33) never move. */
export const CASES: Record<CaseKind, { xr: number; top: number; depth: number }> = {
  mid: { xr: 2.3, top: 2.3, depth: 2.0 },
  full: { xr: 3.0, top: 2.9, depth: 2.3 },
  compact: { xr: 1.05, top: 2.3, depth: 1.6 },
};

export function CaseModel({ kind = "mid", on = false }: { kind?: CaseKind; on?: boolean }) {
  const { body, glow } = useContext(LookContext);
  const { xr, top, depth } = CASES[kind];
  const w = xr + 2.33, h = top + 2.33, cx = (xr - 2.33) / 2, cy = (top - 2.33) / 2, z = depth / 2 - 0.05;
  return (
    <group>
      <B p={[cx, cy, -0.03]} s={[w + 0.1, h + 0.1, 0.06]} c={body} r={0.5} />
      <B p={[cx, top + 0.03, z]} s={[w + 0.1, 0.06, depth]} c={body} r={0.4} />
      <B p={[cx, -2.33, z]} s={[w + 0.1, 0.06, depth]} c={body} r={0.4} />
      <B p={[-2.33, cy, z]} s={[0.06, h, depth]} c={body} r={0.4} />
      <B p={[xr + 0.06, cy, z]} s={[0.14, h + 0.1, depth]} c={body} r={0.3} />
      {/* light strip down the front edge */}
      <B p={[xr - 0.02, cy, depth - 0.08]} s={[0.03, h * 0.82, 0.03]} c="#ffffff" e={on ? glow : undefined} ei={2.4} />
      {/* top vents, front ports and the power button */}
      {Array.from({ length: Math.floor(w / 0.42) - 2 }, (_, i) => <B key={i} p={[-1.9 + i * 0.4, top + 0.062, z]} s={[0.26, 0.004, depth * 0.55]} c={BLACK} />)}
      {[0.5, 0.72].map((dx) => <B key={dx} p={[xr - dx, top + 0.065, depth - 0.25]} s={[0.14, 0.01, 0.06]} c={BLACK} />)}
      <mesh position={[xr - 0.22, top + 0.075, depth - 0.25]}>
        <cylinderGeometry args={[0.09, 0.09, 0.03, 24]} />
        <meshStandardMaterial color={on ? "#ffffff" : "#d1d1d6"} emissive={on ? glow : "#000000"} emissiveIntensity={on ? 2.5 : 0} />
      </mesh>
      {/* expansion-slot covers on the rear wall, cable holes in the tray, feet */}
      {Array.from({ length: 7 }, (_, i) => <B key={i} p={[-2.295, 0.35 - i * 0.2, 0.62]} s={[0.012, 0.15, 1.05]} c={STEEL} m={0.8} r={0.3} />)}
      {xr > 1.5 && [1.0, -0.3].map((y) => <B key={y} p={[0.72, y, 0.002]} s={[0.2, 0.75, 0.01]} c={BLACK} r={0.9} />)}
      {[-1.9, xr - 0.4].map((x) => [0.25, depth - 0.35].map((fz) => <B key={`${x}${fz}`} p={[x, -2.42, fz]} s={[0.4, 0.12, 0.3]} c="#8e9096" />))}
      <group position={[-2.2, 1.25, Math.min(0.95, depth / 2)]} rotation={[0, Math.PI / 2, 0]}><Fan r={0.5} on={on} /></group>
      {kind === "full" && [1.6, 0.2, -1.2].map((y) => (
        <group key={y} position={[xr - 0.12, y, 1.1]} rotation={[0, -Math.PI / 2, 0]}><Fan r={0.6} on={on} /></group>
      ))}
    </group>
  );
}

export function Standoffs() {
  return (
    <group>
      {[-1.1, 0, 1.1].map((x) => [-1.4, 0, 1.4].map((y) => <Cyl key={`${x}${y}`} p={[x, y, 0]} r={0.045} h={0.1} c={GOLD} m={0.9} seg={6} />))}
    </group>
  );
}

export function Motherboard({ on = false }: { on?: boolean }) {
  const { glow } = useContext(LookContext);
  const lit = on ? glow : undefined;
  return (
    <group>
      <B s={[2.44, 3.05, 0.04]} c="#23262b" r={0.7} />
      {/* copper traces and mounting holes */}
      {[[-0.5, -0.05, 1.3, 0.012], [0.3, -0.5, 0.012, 0.7], [-0.9, -1.2, 0.5, 0.012], [0.45, 1.2, 0.9, 0.012], [0.2, -1.1, 0.012, 0.5], [-0.6, 0.25, 0.012, 0.5]].map(([x, y, w, h], i) => (
        <B key={i} p={[x, y, 0.021]} s={[w, h, 0.002]} c="#3b4048" m={0.5} />
      ))}
      {[-1.1, 0, 1.1].map((x) => [-1.4, 0, 1.4].map((y) => <Cyl key={`${x}${y}`} p={[x, y, 0.021]} r={0.06} h={0.004} c={SILVER} m={0.9} />))}
      {/* rear ports block */}
      <B p={[-1.0, 0.95, 0.2]} s={[0.42, 1.1, 0.38]} c={SILVER} m={0.8} r={0.3} />
      {[0.55, 0.85, 1.15, 1.35].map((y) => <B key={y} p={[-1.0, y, 0.392]} s={[0.3, 0.1, 0.005]} c={BLACK} />)}
      {/* CPU socket with its lever, and capacitors around it */}
      <B p={[-0.15, 0.8, 0.035]} s={[0.56, 0.56, 0.04]} c="#dcdce0" m={0.5} />
      <B p={[-0.15, 0.8, 0.04]} s={[0.42, 0.42, 0.04]} c="#8e8e93" m={0.6} />
      <B p={[0.17, 0.78, 0.06]} s={[0.02, 0.6, 0.02]} c={SILVER} m={0.9} r={0.2} />
      {[[-0.45, 0.42], [-0.3, 0.42], [-0.15, 0.42], [0.0, 0.42], [0.28, 1.05], [0.28, 0.9]].map(([x, y]) => <Cyl key={`${x}${y}`} p={[x, y, 0.08]} r={0.04} h={0.12} c="#2e2f33" m={0.4} />)}
      {/* power-delivery heatsinks with fin grooves */}
      <B p={[-0.15, 1.3, 0.12]} s={[0.9, 0.2, 0.2]} c={STEEL} m={0.7} r={0.35} />
      <B p={[-0.62, 0.8, 0.12]} s={[0.2, 0.75, 0.2]} c={STEEL} m={0.7} r={0.35} />
      {[-0.45, -0.25, -0.05, 0.15].map((x) => <B key={x} p={[x, 1.3, 0.222]} s={[0.02, 0.2, 0.004]} c="#6b6d73" />)}
      {[0.55, 0.72, 0.89, 1.06].map((y) => <B key={y} p={[-0.62, y, 0.222]} s={[0.2, 0.02, 0.004]} c="#6b6d73" />)}
      {/* memory slots with clips */}
      {[0.55, 0.68, 0.81, 0.94].map((x, i) => (
        <group key={x}>
          <B p={[x, 0.75, 0.05]} s={[0.06, 1.38, 0.07]} c={i % 2 ? BLACK : "#55555a"} />
          <B p={[x, 1.46, 0.08]} s={[0.07, 0.06, 0.1]} c={WHITE} />
        </group>
      ))}
      {/* power sockets, fan headers, M.2 mount */}
      <B p={[1.14, 0.6, 0.09]} s={[0.12, 0.55, 0.14]} c={WHITE} />
      <B p={[-0.7, 1.44, 0.08]} s={[0.26, 0.12, 0.12]} c={WHITE} />
      {[[0.15, 1.44], [1.1, 1.2], [-1.05, -1.45]].map(([x, y]) => <B key={`${x}${y}`} p={[x, y, 0.06]} s={[0.12, 0.05, 0.08]} c={WHITE} />)}
      <B p={[-0.44, 0.18, 0.04]} s={[0.08, 0.24, 0.05]} c={BLACK} />
      <Cyl p={[0.42, 0.18, 0.04]} r={0.03} h={0.05} c={SILVER} m={0.9} />
      {/* expansion slots, drive ports, chipset heatsink */}
      <B p={[-0.25, -0.2, 0.06]} s={[1.0, 0.07, 0.09]} c="#e5e5ea" />
      <B p={[0.28, -0.2, 0.08]} s={[0.05, 0.1, 0.12]} c={WHITE} />
      <B p={[-0.25, -0.9, 0.06]} s={[1.0, 0.07, 0.09]} c="#55555a" />
      <B p={[-0.55, -0.55, 0.05]} s={[0.3, 0.07, 0.07]} c="#55555a" />
      {[-0.25, -0.45].map((y) => <B key={y} p={[1.12, y, 0.07]} s={[0.16, 0.14, 0.1]} c={BLACK} />)}
      <B p={[0.6, -0.75, 0.07]} s={[0.55, 0.55, 0.1]} c={STEEL} m={0.7} r={0.35} />
      {[-0.15, 0, 0.15].map((d) => <B key={d} p={[0.6 + d, -0.62, 0.122]} s={[0.02, 0.2, 0.004]} c="#6b6d73" />)}
      <B p={[0.6, -0.82, 0.125]} s={[0.4, 0.05, 0.012]} c="#ffffff" e={lit} />
      {/* headers along the bottom edge, audio capacitors, battery, edge lighting */}
      <B p={[1.0, -1.42, 0.06]} s={[0.3, 0.08, 0.08]} c={BLACK} />
      {[0.2, 0.55].map((x) => <B key={x} p={[x, -1.42, 0.06]} s={[0.22, 0.08, 0.08]} c="#2f6fd0" />)}
      {[-1.05, -0.92, -0.79, -0.66].map((x) => <Cyl key={x} p={[x, -1.1, 0.07]} r={0.035} h={0.1} c={GOLD} m={0.8} />)}
      <Cyl p={[-0.75, -0.55, 0.04]} r={0.1} h={0.03} c={SILVER} m={0.9} seg={20} />
      <B p={[-1.19, -0.3, 0.025]} s={[0.04, 2.4, 0.012]} c="#ffffff" e={lit} />
    </group>
  );
}

export function Cpu({ hot = false }: { hot?: boolean }) {
  return (
    <group>
      <B s={[0.42, 0.42, 0.03]} c="#3d7a4a" />
      <B p={[0, 0, 0.03]} s={[0.34, 0.34, 0.04]} c={hot ? "#ff453a" : "#d6d6db"} m={hot ? 0.2 : 0.9} r={0.25} e={hot ? "#ff3b30" : undefined} ei={3} />
      <B p={[0, 0, 0.051]} s={[0.2, 0.1, 0.002]} c="#a9abb1" m={0.9} />
      <B p={[-0.18, -0.18, 0.016]} s={[0.05, 0.05, 0.003]} c={GOLD} m={0.9} rot={[0, 0, Math.PI / 4]} />
      {[-0.19, 0.19].map((x) => <B key={x} p={[x, 0.08, 0.016]} s={[0.03, 0.05, 0.003]} c="#23262b" />)}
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

/** The radiator of the liquid cooler: hangs under the case roof with two fans blowing up through it. */
export function Radiator({ on = false }: { on?: boolean }) {
  return (
    <group>
      <B s={[2.5, 0.22, 1.15]} c={DARK} m={0.5} r={0.4} />
      {Array.from({ length: 12 }, (_, i) => <B key={i} p={[-1.1 + i * 0.2, 0, 0.577]} s={[0.03, 0.18, 0.004]} c="#55555a" />)}
      {[-1.21, 1.21].map((x) => <B key={x} p={[x, 0, 0]} s={[0.08, 0.26, 1.15]} c={BLACK} />)}
      {[-0.62, 0.62].map((x) => (
        <group key={x} position={[x, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><Fan r={0.54} on={on} frame={DARK} /></group>
      ))}
    </group>
  );
}

/** A small card with two antennas that poke out of the back of the case. */
export function WifiCard() {
  return (
    <group>
      <B s={[1.1, 0.02, 0.7]} c="#1f5a35" />
      <B p={[0.1, 0.02, 0.05]} s={[0.5, 0.03, 0.4]} c={SILVER} m={0.9} r={0.25} />
      <B p={[-0.2, 0, -0.38]} s={[0.4, 0.02, 0.07]} c={GOLD} m={0.9} />
      <B p={[-0.57, 0, 0.04]} s={[0.03, 0.14, 0.9]} c={SILVER} m={0.9} r={0.25} />
      {[-0.15, 0.2].map((z) => (
        <mesh key={z} position={[-0.95, 0, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.75, 8]} /><meshStandardMaterial color={BLACK} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/** Origin is the top face of the CPU. `tall` is the tower cooler, `aio` the pump of the liquid cooler; otherwise the low-profile one. */
export function Cooler({ on = false, tall = false, aio = false }: { on?: boolean; tall?: boolean; aio?: boolean }) {
  const { glow } = useContext(LookContext);
  if (aio) return (
    <group>
      <B p={[0, 0, 0.04]} s={[0.52, 0.52, 0.08]} c={COPPER} m={0.9} r={0.3} />
      <Cyl p={[0, 0, 0.2]} r={0.3} h={0.26} c={BLACK} m={0.3} seg={28} />
      <mesh position={[0, 0, 0.335]}>
        <torusGeometry args={[0.22, 0.02, 6, 32]} />
        <meshStandardMaterial color="#ffffff" emissive={on ? glow : "#000000"} emissiveIntensity={on ? 2.4 : 0} />
      </mesh>
      {[-0.1, 0.1].map((y) => <B key={y} p={[0.3, y, 0.2]} s={[0.12, 0.1, 0.1]} c={DARK} />)}
    </group>
  );
  if (tall) return (
    <group>
      <B p={[0, 0, 0.05]} s={[0.5, 0.5, 0.1]} c={COPPER} m={0.9} r={0.3} />
      {[-0.27, -0.09, 0.09, 0.27].map((x) => <Cyl key={x} p={[x, 0, 0.82]} r={0.035} h={1.5} c={COPPER} m={0.9} />)}
      {Array.from({ length: 13 }, (_, i) => <B key={i} p={[0, 0, 0.3 + i * 0.1]} s={[0.8, 0.95, 0.03]} c="#d9dade" m={0.85} r={0.3} />)}
      <B p={[0, 0, 1.58]} s={[0.84, 0.99, 0.04]} c={DARK} m={0.4} />
      <group position={[0.47, 0, 0.92]} rotation={[0, Math.PI / 2, 0]}><Fan r={0.46} on={on} frame={DARK} /></group>
    </group>
  );
  return (
    <group>
      <B p={[0, 0, 0.05]} s={[0.5, 0.5, 0.1]} c={COPPER} m={0.9} r={0.3} />
      {[-0.2, 0.2].map((y) => <B key={y} p={[0, y, 0.13]} s={[1.02, 0.05, 0.05]} c={COPPER} m={0.9} r={0.3} />)}
      {Array.from({ length: 9 }, (_, i) => <B key={i} p={[0, -0.44 + i * 0.11, 0.34]} s={[1.0, 0.035, 0.44]} c="#d9dade" m={0.85} r={0.3} />)}
      <B p={[0, 0, 0.58]} s={[1.05, 1.05, 0.03]} c={WHITE} />
      {[[-0.49, -0.49], [0.49, -0.49], [-0.49, 0.49], [0.49, 0.49]].map(([x, y]) => <Cyl key={`${x}${y}`} p={[x, y, 0.62]} r={0.03} h={0.1} c={SILVER} m={0.9} />)}
      <group position={[0, 0, 0.68]}><Fan r={0.46} on={on} /></group>
    </group>
  );
}

export function Ram({ ddr4 = false, on = false }: { ddr4?: boolean; on?: boolean }) {
  const { glow } = useContext(LookContext);
  const shell = ddr4 ? "#3a3a3c" : "#e5e5ea";
  return (
    <group>
      {[-0.13, 0.13].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <B p={[0, 0, 0.14]} s={[0.035, 1.33, 0.3]} c="#1f5a35" />
          <B p={[0, 0, 0.012]} s={[0.04, 1.25, 0.03]} c={GOLD} m={0.9} />
          <B p={[0, 0, 0.17]} s={[0.07, 1.3, 0.24]} c={shell} m={0.6} r={0.35} />
          {[-0.4, 0, 0.4].map((y) => <B key={y} p={[0.036, y, 0.17]} s={[0.004, 0.22, 0.16]} c={ddr4 ? "#5a5a5e" : "#b9bcc2"} m={0.7} />)}
          <B p={[0, 0, 0.31]} s={[0.05, 1.3, 0.05]} c="#ffffff" e={on ? glow : undefined} />
        </group>
      ))}
    </group>
  );
}

export function Ssd() {
  return (
    <group>
      <B s={[0.8, 0.22, 0.02]} c="#111113" />
      <B p={[-0.12, 0, 0.012]} s={[0.4, 0.16, 0.01]} c={WHITE} />
      {[0.14, 0.27].map((x) => <B key={x} p={[x, 0, 0.014]} s={[0.1, 0.14, 0.012]} c="#2b2d31" />)}
      <B p={[-0.39, 0, 0.011]} s={[0.03, 0.2, 0.004]} c={GOLD} m={0.9} />
      <Cyl p={[0.37, 0, 0.015]} r={0.03} h={0.03} c={SILVER} m={0.9} />
    </group>
  );
}

/** A 3.5 inch hard drive lying flat on the case floor. */
export function Hdd() {
  return (
    <group>
      <B s={[1.0, 0.26, 1.4]} c="#9a9da3" m={0.8} r={0.35} />
      <B p={[0, 0.132, 0.1]} s={[0.7, 0.004, 0.8]} c={WHITE} />
      <B p={[-0.1, 0.136, 0.3]} s={[0.4, 0.002, 0.06]} c={DARK} />
      <B p={[-0.15, 0.136, 0.15]} s={[0.3, 0.002, 0.04]} c="#8e8e93" />
      <B p={[0, 0, 0.702]} s={[0.96, 0.05, 0.01]} c="#1f5a35" />
      {[[-0.42, 0.6], [0.42, 0.6], [-0.42, -0.6], [0.42, -0.6]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.132, z]}><cylinderGeometry args={[0.03, 0.03, 0.01, 8]} /><meshStandardMaterial color={DARK} /></mesh>
      ))}
    </group>
  );
}

/** Stands on its edge in the slot: length on x, thickness on y, height on z. */
export function Gpu({ len = 2.5, on = false }: { len?: number; on?: boolean }) {
  const { glow } = useContext(LookContext);
  const big = len > 2.7, small = len < 2;
  const fans = big ? [-0.95, 0, 0.95] : small ? [0] : [-0.6, 0.6];
  const shell = big ? "#2c2c2e" : "#e8e8ed";
  return (
    <group>
      <B s={[len, 0.36, 1.05]} c={shell} r={0.4} />
      <B p={[0, 0.195, 0]} s={[len, 0.03, 1.05]} c={big ? BLACK : SILVER} m={0.7} r={0.3} />
      {[-0.3, 0, 0.3].map((z) => <B key={z} p={[0.1, 0.212, z]} s={[len * 0.6, 0.004, 0.04]} c={big ? "#3a3a3c" : "#8e9096"} />)}
      {/* bracket with video ports, gold edge connector, heatsink fins showing along the side */}
      <B p={[-len / 2 - 0.02, 0, 0.04]} s={[0.03, 0.42, 1.2]} c={SILVER} m={0.9} r={0.25} />
      {[-0.3, -0.05, 0.2].map((z) => <B key={z} p={[-len / 2 - 0.037, -0.05, z]} s={[0.006, 0.12, 0.18]} c={BLACK} />)}
      <B p={[-len / 2 + 0.75, 0, -0.55]} s={[0.85, 0.02, 0.08]} c={GOLD} m={0.9} />
      {Array.from({ length: Math.round(len * 5) }, (_, i) => <B key={i} p={[-len / 2 + 0.15 + i * 0.19, -0.02, 0.527]} s={[0.02, 0.3, 0.004]} c={big ? "#55555a" : "#b9bcc2"} m={0.7} />)}
      <B p={[-0.15, 0.1, 0.532]} s={[len * 0.5, 0.06, 0.012]} c="#ffffff" e={on ? glow : undefined} />
      {!small && <B p={[len / 2 - 0.5, 0.1, 0.54]} s={[0.3, 0.12, 0.06]} c={BLACK} />}
      {fans.map((x) => (
        <group key={x} position={[x, -0.19, 0]} rotation={[Math.PI / 2, 0, 0]}><Fan r={0.4} on={on} frame={big ? "#48484a" : WHITE} /></group>
      ))}
    </group>
  );
}

/** `tier` picks the paint: 0 budget grey, 1 bronze, 2 gold, 3 platinum. */
export function Psu({ manual = false, on = false, sw = 115, tier = 2 }: { manual?: boolean; on?: boolean; sw?: number; tier?: number }) {
  const stripe = ["#636366", "#b07a4a", GOLD, "#dfe3ea"][tier];
  const dark = manual ? "#636366" : "#48484a";
  return (
    <group>
      <B s={[1.5, 0.86, 1.4]} c={manual ? "#8e8e93" : "#232325"} m={0.5} r={0.45} />
      <B p={[0, 0.33, 0.703]} s={[1.5, 0.07, 0.01]} c={stripe} m={0.7} />
      <group position={[0.28, -0.05, 0.71]}>
        <Fan r={0.32} on={on} frame={dark} />
        {[0.12, 0.22, 0.32].map((r) => <mesh key={r} position={[0, 0, 0.03]}><torusGeometry args={[r, 0.008, 4, 28]} /><meshStandardMaterial color={SILVER} metalness={0.9} roughness={0.3} /></mesh>)}
      </group>
      {/* spec sticker, vents on top, cable sockets */}
      <B p={[-0.45, 0.02, 0.703]} s={[0.42, 0.34, 0.006]} c={WHITE} />
      {[0.1, 0.02, -0.06].map((y) => <B key={y} p={[-0.45, y, 0.708]} s={[0.32, 0.025, 0.002]} c="#8e8e93" />)}
      {[-0.5, -0.25, 0, 0.25, 0.5].map((x) => <B key={x} p={[x, 0.432, 0]} s={[0.12, 0.004, 1.0]} c={BLACK} />)}
      {[-0.4, -0.15, 0.1].map((z) => <B key={z} p={[0.752, 0.15, z]} s={[0.006, 0.14, 0.18]} c={BLACK} />)}
      {manual && (
        <group position={[-0.45, -0.28, 0.71]}>
          <B s={[0.24, 0.14, 0.02]} c={DARK} />
          <B p={[sw === 230 ? 0.05 : -0.05, 0, 0.02]} s={[0.1, 0.1, 0.03]} c="#ff3b30" />
        </group>
      )}
    </group>
  );
}

/** A cable drawn through world-space points, with a plug on its far end; the group sits at the first point. */
export function Cable({ pts, radius = 0.04, color }: { pts: V3[]; radius?: number; color?: string }) {
  const look = useContext(LookContext);
  const [ox, oy, oz] = pts[0], end = pts[pts.length - 1];
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x - ox, y - oy, z - oz)));
    return new THREE.TubeGeometry(curve, 40, radius, 8);
  }, [pts, radius, ox, oy, oz]);
  return (
    <group>
      <mesh geometry={geo} castShadow><meshStandardMaterial color={color ?? look.cable} roughness={0.7} /></mesh>
      <B p={[end[0] - ox, end[1] - oy, end[2] - oz]} s={[radius * 3.4, radius * 3.4, radius * 3.4]} c={DARK} />
    </group>
  );
}

export function Laptop() {
  return (
    <group rotation={[0.25, -0.5, 0]}>
      <B s={[3, 0.12, 2]} c="#d1d1d6" m={0.7} r={0.3} />
      <B p={[0, 0.065, -0.2]} s={[2.6, 0.01, 1.0]} c="#2c2c2e" />
      {[-0.55, -0.32, -0.09, 0.14].map((z) => <B key={z} p={[0, 0.072, z]} s={[2.5, 0.004, 0.02]} c="#48484a" />)}
      <B p={[0, 0.065, 0.65]} s={[0.9, 0.01, 0.5]} c="#bcbcc2" m={0.6} />
      {[-0.3, 0.1].map((z) => <B key={z} p={[-1.502, 0, z]} s={[0.006, 0.05, 0.14]} c={BLACK} />)}
      <group position={[0, 0.06, -1]} rotation={[-0.3, 0, 0]}>
        <B p={[0, 0.95, 0]} s={[3, 1.9, 0.07]} c="#d1d1d6" m={0.7} r={0.3} />
        <B p={[0, 0.95, 0.04]} s={[2.8, 1.7, 0.01]} c="#0a2540" e="#0a84ff" ei={0.5} />
        <B p={[0, 1.83, 0.046]} s={[0.05, 0.03, 0.004]} c={BLACK} />
      </group>
    </group>
  );
}

export function Printer() {
  return (
    <group rotation={[0.2, -0.5, 0]}>
      <B s={[3, 1.1, 2.2]} c="#f2f2f7" r={0.4} />
      <B p={[0, 0.63, 0]} s={[3, 0.16, 2.2]} c="#dcdce1" r={0.4} />
      <B p={[0, 0.712, 0]} s={[2.6, 0.004, 1.8]} c="#c7c9ce" />
      <B p={[0, -0.05, 1.105]} s={[2.2, 0.14, 0.02]} c={DARK} />
      <B p={[0, -0.2, 1.5]} s={[2.1, 0.05, 0.9]} c="#d1d1d6" />
      <B p={[0, -0.16, 1.5]} s={[1.7, 0.012, 0.8]} c="#ffffff" />
      <B p={[0, 1.1, -0.95]} s={[1.7, 1.0, 0.012]} c="#ffffff" rot={[-0.25, 0, 0]} />
      <B p={[0.95, 0.3, 1.105]} s={[0.6, 0.22, 0.02]} c={DARK} />
      <B p={[0.85, 0.3, 1.117]} s={[0.3, 0.14, 0.004]} c="#0a2540" e="#0a84ff" ei={0.6} />
      {[1.08, 1.18].map((x) => <B key={x} p={[x, 0.3, 1.117]} s={[0.05, 0.05, 0.006]} c="#34c759" e="#34c759" />)}
    </group>
  );
}
