"use client";
import { ReactNode, useContext, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Html, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Installed, partById, Slot } from "@/lib/parts";
import type { Fx } from "@/lib/store";
import { Cable, CaseModel, CASES, Cooler, Cpu, Fan, Gpu, Hdd, LookContext, Motherboard, Paste, Psu, Radiator, Ram, Ssd, Standoffs, V3, WifiCard } from "./models";

const M: V3 = [-0.75, 0.55, 0.12]; // motherboard centre
const PSU_AT: V3 = [-1.5, -1.84, 0.76];
const CPU_XY: [number, number] = [M[0] - 0.15, M[1] + 0.8];
const gpuAt = (len = 2.5): V3 => [M[0] - 1.2 + len / 2, M[1] - 0.37, 0.77];
const gpuPlug = (len = 2.5): V3 => [len - 2.45, 0.28, 1.36];
const hddAt = (xr: number): V3 => [xr - 0.75, -2.17, 0.75];
const WIFI_AT: V3 = [M[0] - 0.55, M[1] - 0.95, 0.5];
const fansAt = (xr: number): V3 => [xr - 0.12, 0.2, 1.0];

/** Where each slot sits and how big its highlight box is. */
export function slotBox(slot: Slot, len = 2.5, xr = CASES.mid.xr): { at: V3; size: V3 } | null {
  switch (slot) {
    case "standoffs": return { at: [M[0], M[1], 0.06], size: [2.5, 3.1, 0.12] };
    case "mobo": return { at: M, size: [2.5, 3.1, 0.16] };
    case "cpu": return { at: [...CPU_XY, 0.2], size: [0.55, 0.55, 0.12] };
    case "paste": return { at: [...CPU_XY, 0.27], size: [0.3, 0.3, 0.1] };
    case "cooler": return { at: [...CPU_XY, 0.64], size: [1.1, 1.1, 0.8] };
    case "ram": return { at: [M[0] + 0.81, M[1] + 0.75, 0.34], size: [0.42, 1.4, 0.36] };
    case "ssd": return { at: [M[0], M[1] + 0.18, 0.18], size: [0.86, 0.28, 0.08] };
    case "gpu": return { at: gpuAt(len), size: [len + 0.05, 0.46, 1.12] };
    case "hdd": return { at: hddAt(xr), size: [1.05, 0.3, 1.45] };
    case "fans": return { at: fansAt(xr), size: [0.3, 2.7, 1.2] };
    case "wifi": return { at: WIFI_AT, size: [1.2, 0.14, 0.8] };
    case "psu": return { at: PSU_AT, size: [1.55, 0.9, 1.45] };
    case "c24": return { at: [M[0] + 1.14, M[1] + 0.6, 0.3], size: [0.3, 0.6, 0.3] };
    case "ccpu": return { at: [M[0] - 0.7, M[1] + 1.44, 0.28], size: [0.36, 0.26, 0.3] };
    case "cpcie": return { at: gpuPlug(len), size: [0.4, 0.3, 0.2] };
    case "cfp": return { at: [M[0] + 1.0, M[1] - 1.42, 0.25], size: [0.4, 0.22, 0.3] };
    default: return null;
  }
}

/** Drops a part into place, and throws it across the room when the build explodes. */
function Mount({ at, boom, children }: { at: V3; boom: boolean; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const s = useRef({ t: 0, flying: false, v: new THREE.Vector3(), w: new THREE.Vector3() });
  useFrame((_, d) => {
    const o = g.current;
    if (!o) return;
    const dt = Math.min(d, 0.05), st = s.current;
    if (boom) {
      if (!st.flying) {
        st.flying = true;
        st.v.set(at[0] - PSU_AT[0], at[1] - PSU_AT[1] + 1.2, at[2] - PSU_AT[2] + 0.8).normalize().multiplyScalar(3 + Math.random() * 3.5);
        st.v.x += (Math.random() - 0.5) * 3;
        st.v.z = st.v.z * 0.4 + Math.random() * 1.2;
        st.w.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(10);
      }
      st.v.y -= 9 * dt;
      o.position.addScaledVector(st.v, dt);
      o.rotation.x += st.w.x * dt; o.rotation.y += st.w.y * dt; o.rotation.z += st.w.z * dt;
      if (o.position.y < -2.3) {
        o.position.y = -2.3;
        st.v.y *= -0.35; st.v.x *= 0.6; st.v.z *= 0.6;
        st.w.multiplyScalar(0.5);
      }
    } else if (st.t < 1) {
      st.t = Math.min(1, st.t + dt * 2.4);
      const e = 1 - Math.pow(1 - st.t, 3);
      o.position.set(at[0], at[1], at[2] + (1 - e) * 2.5);
      o.scale.setScalar(0.8 + 0.2 * e);
    }
  });
  return <group ref={g} position={[at[0], at[1], at[2] + 2.5]} scale={0.8}>{children}</group>;
}

function Ghost({ at, size, snap, onClick }: { at: V3; size: V3; snap?: boolean; onClick?: () => void }) {
  const m = useRef<THREE.MeshBasicMaterial>(null);
  const t = useRef(0);
  useFrame((_, dt) => { t.current += dt; if (m.current) m.current.opacity = snap ? 0.7 : 0.28 + 0.16 * Math.sin(t.current * 5); });
  useEffect(() => () => { document.body.style.cursor = ""; }, []);
  return (
    <mesh
      position={at}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onPointerOver={() => { document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { document.body.style.cursor = ""; }}
    >
      <boxGeometry args={size} />
      <meshBasicMaterial ref={m} color={snap ? "#34d399" : "#22b8ff"} transparent opacity={0.3} depthWrite={false} />
    </mesh>
  );
}

function Sparks({ at, n = 80, speed = 6, bursts = 1 }: { at: V3; n?: number; speed?: number; bursts?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const sim = useRef({ t: 0, fired: 0, p: [] as THREE.Vector3[], v: [] as THREE.Vector3[], life: [] as number[] });
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, d) => {
    const mesh = ref.current;
    if (!mesh) return;
    const dt = Math.min(d, 0.05), s = sim.current;
    s.t += dt;
    if (s.fired < bursts && s.t >= s.fired * 0.35) {
      s.fired++;
      for (let i = 0; i < n; i++) {
        s.p[i] = new THREE.Vector3(...at);
        s.v[i] = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.2, Math.random() - 0.3).normalize().multiplyScalar(speed * (0.3 + Math.random()));
        s.life[i] = 0.4 + Math.random() * 0.8;
      }
    }
    for (let i = 0; i < n; i++) {
      const alive = s.life[i] > 0;
      if (alive) {
        s.life[i] -= dt;
        s.v[i].y -= 9 * dt;
        s.p[i].addScaledVector(s.v[i], dt);
        dummy.position.copy(s.p[i]);
      }
      dummy.scale.setScalar(alive ? Math.max(0, s.life[i]) : 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false}>
      <boxGeometry args={[0.07, 0.07, 0.07]} />
      <meshBasicMaterial color="#ff9f0a" toneMapped={false} />
    </instancedMesh>
  );
}

function Smoke({ at, dark = false, n = 22 }: { at: V3; dark?: boolean; n?: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const t = useRef(0);
  useFrame((_, d) => {
    t.current += Math.min(d, 0.05);
    refs.current.forEach((m, i) => {
      if (!m) return;
      const age = t.current - i * 0.12, life = 2.6;
      const k = age < 0 ? 0 : (age % life) / life;
      m.visible = age >= 0;
      m.position.set(at[0] + Math.sin(i * 2.4) * 0.35 * k, at[1] + k * 2.6, at[2] + 0.3 + Math.cos(i * 1.7) * 0.3 * k);
      m.scale.setScalar(0.15 + k * (dark ? 0.6 : 0.4));
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - k) * (dark ? 0.3 : 0.22);
    });
  });
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }} visible={false}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color={dark ? "#3a3a3c" : "#8e8e93"} transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

export function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[4, 7, 9]} intensity={1.5} castShadow
        shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6}
      />
      <mesh position={[0, -2.49, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.14} />
      </mesh>
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 4]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-6, 1, 3]} rotation={[0, Math.PI / 2, 0]} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[6, 1, 3]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 4, 1]} />
      </Environment>
    </>
  );
}

/** A callout pinned to a point in the case: name, short stem, dot on the part. */
function Label({ at, text }: { at: V3; text: string }) {
  return (
    <Html position={at} zIndexRange={[10, 0]} style={{ pointerEvents: "none", transform: "translate(-50%, -100%)" }}>
      <div className="flex flex-col items-center">
        <span className="whitespace-nowrap rounded-md border border-line bg-card/90 px-1.5 py-0.5 text-[11px] font-medium leading-tight text-ink shadow-sm">{text}</span>
        <span className="h-3 w-px bg-accent" />
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      </div>
    </Html>
  );
}

/** Name and anchor point for each installed part. Parts hidden under another part get no label. */
function labelsFor(ins: Installed, xr: number, top: number): [string, V3][] {
  const all: [unknown, string, V3][] = [
    [ins.standoffs && !ins.mobo, "Standoffs", [M[0], M[1], 0.12]],
    [ins.mobo, "Motherboard", [M[0] - 0.75, M[1] - 1.25, 0.2]],
    [ins.cpu && !ins.cooler, "CPU", [CPU_XY[0] - 0.12, CPU_XY[1] + 0.12, 0.25]],
    [ins.paste && !ins.cooler, "Thermal paste", [CPU_XY[0] + 0.05, CPU_XY[1], 0.3]],
    [ins.cooler, "Cooler", [CPU_XY[0] - 0.2, CPU_XY[1] + 0.2, 0.95]],
    [ins.ram, "Memory", [M[0] + 0.81, M[1] + 1.25, 0.5]],
    [ins.ssd, "SSD", [M[0] + 0.25, M[1] + 0.18, 0.2]],
    [ins.hdd, "Hard drive", [xr - 0.75, -2.0, 1.2]],
    [ins.fans, "Case fans", [xr - 0.15, 0.9, 1.5]],
    [ins.wifi, "Wi-Fi card", [WIFI_AT[0] + 0.3, WIFI_AT[1], 0.85]],
    [partById(ins.cooler)?.aio, "Radiator", [M[0] + 0.9, top - 0.3, 1.4]],
    [ins.gpu, "Graphics card", [M[0] - 0.6, M[1] - 0.37, 1.32]],
    [ins.psu, "Power supply", [PSU_AT[0] - 0.2, PSU_AT[1] + 0.43, 1.2]],
    [ins.c24, "24-pin power", [Math.min(1.3, xr - 0.25), 0.2, 0.5]],
    [ins.ccpu, "CPU power", [-2.15, 0.6, 0.15]],
    [ins.cpcie, "Graphics power", [Math.min(0.95, xr - 0.25), -1.0, 1.3]],
    [ins.cfp, "Front panel", [(xr + 0.25) / 2 + 0.2, -1.5, 0.2]],
  ];
  return all.filter(([shown]) => shown).map(([, text, at]) => [text, at]);
}

/** A ring that bursts outward where a part has just been installed. */
function Pulse({ at, size }: { at: V3; size: number }) {
  const { glow } = useContext(LookContext);
  const mesh = useRef<THREE.Mesh>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    t.current = Math.min(1, t.current + dt * 1.8);
    m.scale.setScalar(0.3 + t.current * 1.3);
    (m.material as THREE.MeshBasicMaterial).opacity = 1 - t.current;
    m.visible = t.current < 1;
  });
  return (
    <mesh ref={mesh} position={[at[0], at[1], at[2] + 0.3]}>
      <torusGeometry args={[size, 0.03, 6, 48]} />
      <meshBasicMaterial color={glow} transparent depthTest={false} toneMapped={false} />
    </mesh>
  );
}

const SMOKE_AT: Record<"psu" | "mobo" | "cpu" | "gpu", V3> = { psu: PSU_AT, mobo: [M[0], M[1] - 0.6, 0.2], cpu: [...CPU_XY, 0.4], gpu: [M[0], M[1] - 0.37, 1.1] };

export const FULL_BUILD: Installed = {
  case: "case-mid", standoffs: "standoffs", mobo: "mb-am5", cpu: "cpu-am5", paste: "paste", cooler: "cooler", ram: "ram-ddr5", ssd: "ssd",
  gpu: "gpu-mid", psu: "psu-750", c24: "c24", ccpu: "ccpu", cpcie: "cpcie", cfp: "cfp", display: "disp-gpu",
};

interface RigProps {
  installed: Installed;
  fx: Fx;
  psuSwitch?: number;
  runId?: number;
  labels?: boolean;
  ghost?: { slot: Slot; len?: number; snap?: boolean } | null;
  pulse?: { slot: Slot; len?: number; n: number } | null;
  onGhost?: () => void;
}

export function PCRig({ installed: ins, fx, psuSwitch = 230, runId = 0, labels = false, ghost, pulse, onGhost }: RigProps) {
  const root = useRef<THREE.Group>(null);
  const shake = useRef(0);
  useEffect(() => { if (fx.boom) shake.current = 0.5; else if (fx.sparks) shake.current = 0.08; }, [fx.boom, fx.sparks]);
  useFrame((_, dt) => {
    if (!root.current) return;
    shake.current *= Math.pow(0.02, dt);
    const a = shake.current > 0.002 ? shake.current : 0;
    root.current.position.set((Math.random() - 0.5) * a, (Math.random() - 0.5) * a, 0);
  });

  const mobo = partById(ins.mobo), gpu = partById(ins.gpu), psu = partById(ins.psu);
  const on = fx.fans, boom = fx.boom;
  const kind = partById(ins.case)?.caseKind ?? "mid";
  const { xr, top } = CASES[kind], len = gpu?.len;
  const cooler = partById(ins.cooler);
  const radAt: V3 = [M[0] + 0.25, top - 0.2, 0.9];
  // Cables hug the front wall, so they follow it when the case gets narrower.
  const cables = useMemo(() => {
    const edge = Math.min(1.3, xr - 0.25), plug = gpuPlug(len), hdd = hddAt(xr);
    return {
      c24: [[-0.8, -1.42, 1.0], [edge - 0.05, -1.6, 0.7], [edge, 0.6, 0.45], [M[0] + 1.14, M[1] + 0.6, 0.3]] as V3[],
      ccpu: [[-2.0, -1.42, 0.4], [-2.18, 0.2, 0.12], [-2.05, 2.0, 0.2], [M[0] - 0.7, M[1] + 1.44, 0.26]] as V3[],
      cfp: [[xr - 0.05, -1.3, 0.6], [(xr + 0.25) / 2 + 0.2, -1.5, 0.2], [M[0] + 1.0, M[1] - 1.42, 0.2]] as V3[],
      pcie: [[-0.9, -1.42, 1.1], [edge - 0.35, -1.0, 1.3], [edge - 0.45, -0.1, 1.5], plug] as V3[],
      tubes: [-0.1, 0.1].map((d) => [[CPU_XY[0] + 0.4, CPU_XY[1] + d, 0.45], [CPU_XY[0] + 0.75, CPU_XY[1] + 0.5, 0.9], [M[0] + 1.0 + d, top - 0.5, 0.9], [M[0] + 0.9 + d, top - 0.32, 0.9]] as V3[]),
      sata: [[hdd[0], hdd[1] + 0.13, 0.2], [hdd[0] + 0.1, -1.4, 0.15], [M[0] + 1.12, M[1] - 0.35, 0.2]] as V3[],
    };
  }, [xr, top, len]);
  const g = ghost ? slotBox(ghost.slot, ghost.len, xr) : null;
  const p = pulse ? slotBox(pulse.slot, pulse.len, xr) : null;

  return (
    <group ref={root}>
      <CaseModel kind={kind} on={on} />
      {ins.standoffs && <Mount at={[M[0], M[1], 0.05]} boom={boom}><Standoffs /></Mount>}
      {mobo && <Mount key={mobo.id} at={M} boom={boom}><Motherboard on={on} /></Mount>}
      {ins.cpu && <Mount key={ins.cpu} at={[...CPU_XY, 0.19]} boom={boom}><Cpu hot={fx.hot} /></Mount>}
      {ins.paste && <Mount at={[...CPU_XY, 0.245]} boom={boom}><Paste /></Mount>}
      {ins.cooler && <Mount key={ins.cooler} at={[...CPU_XY, 0.24]} boom={boom}><Cooler on={on} tall={cooler?.tall} aio={cooler?.aio} /></Mount>}
      {cooler?.aio && <Mount key={`rad${kind}`} at={radAt} boom={boom}><Radiator on={on} /></Mount>}
      {cooler?.aio && cables.tubes.map((pts, i) => <Mount key={`tube${i}${kind}`} at={pts[0]} boom={boom}><Cable pts={pts} radius={0.055} color="#0e0e10" /></Mount>)}
      {ins.wifi && <Mount at={WIFI_AT} boom={boom}><WifiCard /></Mount>}
      {ins.fans && <Mount key={`fans${kind}`} at={fansAt(xr)} boom={boom}>
        {[0.75, -0.6].map((y) => <group key={y} position={[0, y, 0]} rotation={[0, -Math.PI / 2, 0]}><Fan r={0.58} on={on} /></group>)}
      </Mount>}
      {ins.ram && <Mount key={ins.ram} at={[M[0] + 0.81, M[1] + 0.75, 0.2]} boom={boom}><Ram ddr4={partById(ins.ram)?.ramType === "DDR4"} on={on} /></Mount>}
      {ins.ssd && <Mount at={[M[0], M[1] + 0.18, 0.17]} boom={boom}><Ssd /></Mount>}
      {gpu && <Mount key={gpu.id} at={gpuAt(len)} boom={boom}><Gpu len={len} on={on && (!!ins.cpcie || gpu.needsPower === false)} /></Mount>}
      {ins.hdd && <Mount key={`hdd${kind}`} at={hddAt(xr)} boom={boom}><Hdd /></Mount>}
      {ins.hdd && <Mount key={`sata${kind}`} at={cables.sata[0]} boom={boom}><Cable pts={cables.sata} radius={0.025} color="#c0392b" /></Mount>}
      {psu && <Mount key={psu.id} at={PSU_AT} boom={boom}><Psu manual={psu.manualSwitch} on={on} sw={psuSwitch} tier={[450, 550, 750, 1000].indexOf(psu.watts ?? 750)} /></Mount>}
      {ins.c24 && <Mount key={`c24${kind}`} at={cables.c24[0]} boom={boom}><Cable pts={cables.c24} radius={0.06} /></Mount>}
      {ins.ccpu && <Mount at={cables.ccpu[0]} boom={boom}><Cable pts={cables.ccpu} /></Mount>}
      {ins.cpcie && <Mount key={`pcie${len}${kind}`} at={cables.pcie[0]} boom={boom}><Cable pts={cables.pcie} /></Mount>}
      {ins.cfp && <Mount key={`cfp${kind}`} at={cables.cfp[0]} boom={boom}><Cable pts={cables.cfp} radius={0.03} color="#636366" /></Mount>}

      {labels && !boom && labelsFor(ins, xr, top).map(([text, at]) => <Label key={text} at={at} text={text} />)}
      {p && <Pulse key={pulse!.n} at={p.at} size={Math.max(...p.size) * 0.45} />}
      {g && <Ghost key={ghost!.slot} at={g.at} size={g.size} snap={ghost!.snap} onClick={onGhost} />}
      {fx.sparks && <Sparks key={`s${runId}`} at={boom ? PSU_AT : SMOKE_AT.mobo} n={boom ? 110 : 50} speed={boom ? 9 : 4} bursts={boom ? 1 : 5} />}
      {fx.smoke && <Smoke key={`k${runId}${fx.smoke}`} at={SMOKE_AT[fx.smoke]} dark={fx.smoke === "psu"} />}
    </group>
  );
}
