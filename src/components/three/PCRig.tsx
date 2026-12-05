"use client";
import { ReactNode, useContext, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Installed, partById, Slot } from "@/lib/parts";
import type { Fx } from "@/lib/store";
import { Static, StaticSig } from "./Static";
import { B, Cable, CaseModel, CASES, Cooler, Cpu, Fan, Gpu, Hdd, IoShield, LookContext, Motherboard, Paste, Psu, Radiator, Ram, Ssd, Ssd25, Standoffs, V3, WifiCard } from "./models";

const M: V3 = [-0.75, 0.55, 0.12]; // motherboard centre
const PSU_AT: V3 = [-1.5, -1.84, 0.76];
const CPU_XY: [number, number] = [M[0] - 0.15, M[1] + 0.8];
const gpuAt = (len = 2.5): V3 => [M[0] - 1.2 + len / 2, M[1] - 0.37, 0.77];
const gpuPlug = (len = 2.5): V3 => [len - 2.45, 0.28, 1.36];
const hddAt = (xr: number): V3 => [xr - 0.75, -2.17, 0.75];
/** The power and data sockets of the drive in the bay, on its top face near the tray. */
const drivePlug = (xr: number, dx: number): V3 => [xr - 0.75 + dx, -2.0, 0.3];
const FAN_HDR: V3 = [M[0] + 0.15, M[1] + 1.44, 0.2];
const SATA_PORT: V3 = [M[0] + 1.12, M[1] - 0.35, 0.22];
const USB_HDR: V3 = [M[0] + 0.55, M[1] - 1.42, 0.2];
const AUDIO_HDR: V3 = [M[0] - 1.05, M[1] - 1.45, 0.2];
const IO_AT: V3 = [-2.28, M[1] + 0.95, 0.34];
const WIFI_AT: V3 = [M[0] - 0.55, M[1] - 0.95, 0.5];
const fansAt = (xr: number): V3 => [xr - 0.12, 0.2, 1.0];

/** Where each slot sits and how big its highlight box is. */
export function slotBox(slot: Slot, len = 2.5, xr = CASES.mid.xr, top = CASES.mid.top): { at: V3; size: V3 } | null {
  switch (slot) {
    case "topfans": return { at: [M[0] + 0.25, top - 0.16, 0.9], size: [2.5, 0.26, 1.2] };
    case "ioshield": return { at: IO_AT, size: [0.1, 1.2, 0.5] };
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
    case "cfan": return { at: FAN_HDR, size: [0.24, 0.16, 0.24] };
    case "csata": return { at: SATA_PORT, size: [0.26, 0.44, 0.24] };
    case "csatap": return { at: drivePlug(xr, -0.25), size: [0.34, 0.24, 0.34] };
    case "cusb": return { at: USB_HDR, size: [0.5, 0.18, 0.24] };
    case "caudio": return { at: AUDIO_HDR, size: [0.26, 0.16, 0.24] };
    default: return null;
  }
}

/** Where a motherboard socket is. Mostly the slot itself; card slots are marked on the board, not at the card's centre. */
export function portAt(slot: Slot, xr: number): V3 {
  if (slot === "gpu") return [M[0] + 0.1, M[1] - 0.2, 0.2];
  if (slot === "wifi") return [M[0] + 0.1, M[1] - 0.9, 0.2];
  return slotBox(slot, 2.5, xr)!.at;
}

export interface Spot { slot: Slot; at: V3; size: V3 }

/**
 * Every place you can point at: each fitted part, and each empty socket or bay. A spot is a
 * box around it. Parts that sit on top of others (the cooler, the paste) only count once fitted,
 * so an empty one never covers the socket underneath.
 */
export function spotsFor(ins: Installed, xr: number, top: number, skip?: Slot | null): Spot[] {
  const gpu = partById(ins.gpu), len = gpu?.len;
  const box = (slot: Slot): Spot | null => { const b = slotBox(slot, len, xr, top); return b && { slot, ...b }; };
  const list: (Spot | null)[] = [box("psu"), box("hdd"), box("fans"), box("topfans"), box("ioshield")];
  if (!ins.mobo) list.push(ins.standoffs ? box("standoffs") : box("mobo"));
  else {
    list.push(box("mobo"), box("ram"), box("ssd"), box("c24"), box("ccpu"), box("cfan"), box("csata"), box("cusb"), box("caudio"), box("cfp"));
    if (ins.cooler) list.push(box("cooler")); else list.push(ins.paste ? box("paste") : box("cpu"));
    // An empty card slot is just the slot on the board; a fitted card is the whole card.
    list.push(gpu ? box("gpu") : { slot: "gpu", at: portAt("gpu", xr), size: [1.9, 0.14, 0.14] });
    list.push(ins.wifi ? box("wifi") : { slot: "wifi", at: portAt("wifi", xr), size: [0.7, 0.12, 0.14] });
    if (gpu && gpu.needsPower !== false) list.push(box("cpcie"));
  }
  if (ins.hdd) list.push(box("csatap"));
  return list.filter((s): s is Spot => !!s && s.slot !== skip);
}

const UNIT = new THREE.BoxGeometry(1, 1, 1);
const HOVER_MAT = new THREE.MeshBasicMaterial({ color: "#f0531c", transparent: true, opacity: 0.24, depthWrite: false, depthTest: false });
const noRaycast = () => null;

/**
 * Of all the spots under the pointer, the smallest one. A big empty area in front, such as the
 * top fan mounts, would otherwise hide the small sockets behind it.
 */
function smallest(hits: { object: THREE.Object3D }[]): Slot | null {
  let best: THREE.Object3D | null = null, size = Infinity;
  for (const { object } of hits) {
    if (!object.userData.slot) continue;
    const v = object.scale.x * object.scale.y * object.scale.z;
    if (v < size) { size = v; best = object; }
  }
  return best ? (best.userData.slot as Slot) : null;
}

/**
 * Unseen boxes that catch the pointer. The nearest one under the pointer lights up, and a
 * click on it (not a drag, which turns the camera) asks for its explanation.
 */
function Spots({ list, hover, onHover, onPick }: { list: Spot[]; hover: Slot | null; onHover: (slot: Slot | null) => void; onPick: (slot: Slot) => void }) {
  useEffect(() => () => { document.body.style.cursor = ""; }, []);
  const lit = list.find((s) => s.slot === hover);
  return (
    <>
      <group
        onPointerMove={(e) => { e.stopPropagation(); onHover(smallest(e.intersections)); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}
        onClick={(e) => { e.stopPropagation(); const slot = smallest(e.intersections); if (slot && e.delta < 6) onPick(slot); }}
      >
        {/* A little larger than the part, so thin sockets and small headers are easy to point at. */}
        {list.map((s) => <mesh key={s.slot} geometry={UNIT} position={s.at} scale={s.size.map((v) => v + 0.1) as V3} userData={{ slot: s.slot }} visible={false} />)}
      </group>
      {lit && <mesh geometry={UNIT} material={HOVER_MAT} position={lit.at} scale={lit.size.map((v) => v + 0.04) as V3} raycast={noRaycast} renderOrder={5} />}
    </>
  );
}

/** Drops a part into place, and throws it across the room when the build explodes. */
function Mount({ at, boom, children }: { at: V3; boom: boolean; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const s = useRef({ t: 0, flying: false, v: new THREE.Vector3(), w: new THREE.Vector3() });
  useFrame((three, d) => {
    const o = g.current;
    if (!o) return;
    const dt = Math.min(d, 0.05), st = s.current;
    if (boom || st.t < 1) three.invalidate();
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
  return <group ref={g} position={[at[0], at[1], at[2] + 2.5]} scale={0.8}><Static>{children}</Static></group>;
}

function Ghost({ at, size, snap, bad, onClick }: { at: V3; size: V3; snap?: boolean; bad?: boolean; onClick?: () => void }) {
  const m = useRef<THREE.MeshBasicMaterial>(null);
  const t = useRef(0);
  useFrame((three, dt) => { t.current += dt; if (m.current) m.current.opacity = snap ? 0.7 : 0.28 + 0.16 * Math.sin(t.current * 5); three.invalidate(); });
  useEffect(() => () => { document.body.style.cursor = ""; }, []);
  return (
    <mesh
      position={at}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onPointerOver={() => { document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { document.body.style.cursor = ""; }}
    >
      <boxGeometry args={size} />
      <meshBasicMaterial ref={m} color={bad ? "#ff453a" : snap ? "#34d399" : "#22b8ff"} transparent opacity={0.3} depthWrite={false} />
    </mesh>
  );
}

function Sparks({ at, n = 80, speed = 6, bursts = 1 }: { at: V3; n?: number; speed?: number; bursts?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const sim = useRef({ t: 0, fired: 0, p: [] as THREE.Vector3[], v: [] as THREE.Vector3[], life: [] as number[] });
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((three, d) => {
    three.invalidate();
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
  useFrame((three, d) => {
    three.invalidate();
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

/** Soft light panels above and to the sides, baked once into the reflection map that gives metal its shine. */
function StudioLight() {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { gl, scene } = get();
    const room = new THREE.Scene();
    const plane = new THREE.PlaneGeometry(1, 1);
    const panel = (k: number, pos: V3, rotY: number, sx: number, sy: number) => {
      const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
      m.position.set(...pos); m.rotation.y = rotY; m.scale.set(sx, sy, 1); m.lookAt(0, 0, 0);
      room.add(m);
    };
    panel(3, [0, 6, 4], 0, 10, 4);
    panel(1.5, [-6, 1, 3], Math.PI / 2, 8, 4);
    panel(1.5, [6, 1, 3], -Math.PI / 2, 8, 4);
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    pmrem.dispose(); plane.dispose();
    room.traverse((o) => { if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose(); });
    return () => { if (scene.environment === target.texture) scene.environment = null; target.dispose(); };
  }, [get]);
  return null;
}

export function SceneLights({ lite = false }: { lite?: boolean }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[4, 7, 9]} intensity={1.5} castShadow
        shadow-mapSize={lite ? [512, 512] : [1024, 1024]} shadow-bias={-0.0004}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6}
      />
      <mesh position={[0, -2.49, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.14} />
      </mesh>
      <StudioLight />
    </>
  );
}

/** The slot each callout belongs to. Cable slots all start with "c" followed by a second consonant. */
const LABEL_SLOT: Record<string, Slot> = {
  "Standoffs": "standoffs", "Motherboard": "mobo", "CPU": "cpu", "Thermal paste": "paste", "Cooler": "cooler", "Radiator": "cooler", "Memory": "ram",
  "SSD": "ssd", "Hard drive": "hdd", "SATA SSD": "hdd", "Case fans": "fans", "Top fans": "topfans", "I/O shield": "ioshield", "Wi-Fi card": "wifi",
  "Sound card": "wifi", "Graphics card": "gpu", "Power supply": "psu", "24-pin power": "c24", "CPU power": "ccpu", "Graphics power": "cpcie",
  "Front panel": "cfp", "Fan lead": "cfan", "SATA data": "csata", "SATA power": "csatap", "Front USB": "cusb", "Front audio": "caudio",
};
const CABLES: Slot[] = ["c24", "ccpu", "cpcie", "cfp", "cfan", "csata", "csatap", "cusb", "caudio"];

/** Name, slot and anchor point for each installed part, and whether it is a cable. Parts hidden under another part get no label. */
export function labelsFor(ins: Installed, xr: number, top: number): { text: string; at: V3; slot: Slot; cable: boolean }[] {
  const all: [unknown, string, V3][] = [
    [ins.standoffs && !ins.mobo, "Standoffs", [M[0], M[1], 0.12]],
    [ins.mobo, "Motherboard", [M[0] - 0.75, M[1] - 1.25, 0.2]],
    [ins.cpu && !ins.cooler, "CPU", [CPU_XY[0] - 0.12, CPU_XY[1] + 0.12, 0.25]],
    [ins.paste && !ins.cooler, "Thermal paste", [CPU_XY[0] + 0.05, CPU_XY[1], 0.3]],
    [ins.cooler, "Cooler", [CPU_XY[0] - 0.2, CPU_XY[1] + 0.2, 0.95]],
    [ins.ram, "Memory", [M[0] + 0.81, M[1] + 1.25, 0.5]],
    [ins.ssd, "SSD", [M[0] + 0.25, M[1] + 0.18, 0.2]],
    [ins.hdd, ins.hdd === "hdd" ? "Hard drive" : "SATA SSD", [xr - 0.75, -2.0, 1.2]],
    [ins.fans, "Case fans", [xr - 0.15, 0.9, 1.5]],
    [ins.topfans, "Top fans", [M[0] - 0.4, top - 0.2, 1.4]],
    [ins.ioshield, "I/O shield", [IO_AT[0], IO_AT[1] + 0.5, 0.5]],
    [ins.wifi, ins.wifi === "sound" ? "Sound card" : "Wi-Fi card", [WIFI_AT[0] + 0.3, WIFI_AT[1], 0.85]],
    [partById(ins.cooler)?.aio, "Radiator", [M[0] + 0.9, top - 0.3, 1.4]],
    [ins.gpu, "Graphics card", [M[0] - 0.6, M[1] - 0.37, 1.32]],
    [ins.psu, "Power supply", [PSU_AT[0] - 0.2, PSU_AT[1] + 0.43, 1.2]],
    [ins.c24, "24-pin power", [Math.min(1.3, xr - 0.25), 0.2, 0.5]],
    [ins.ccpu, "CPU power", [-2.15, 0.6, 0.15]],
    [ins.cpcie, "Graphics power", [Math.min(0.85, xr - 0.45), -0.1, 1.5]],
    [ins.cfp, "Front panel", [(xr + 0.25) / 2 + 0.2, -1.5, 0.2]],
    [ins.cfan, "Fan lead", [M[0] + 0.2, M[1] + 1.32, 0.4]],
    [ins.csata, "SATA data", [SATA_PORT[0] + (xr - 0.6 - SATA_PORT[0]) * 0.3, SATA_PORT[1] - 0.48, 0.2]],
    [ins.csatap, "SATA power", [(xr - 1.75) / 2, -1.78, 0.4]],
    [ins.cusb, "Front USB", [USB_HDR[0], -1.15, 0.2]],
    [ins.caudio, "Front audio", [-1.2, -1.3, 0.12]],
  ];
  return all.filter(([shown]) => shown).map(([, text, at]) => ({ text, at, slot: LABEL_SLOT[text], cable: CABLES.includes(LABEL_SLOT[text]) }));
}

/**
 * The glowing "goes here" box, the ring that bursts when a part goes in, and the sparks each
 * get a fresh material whenever they appear. Building the shader for one takes the graphics
 * chip a noticeable moment, and three.js throws a shader away when the last material using it
 * goes. These stand-ins never go, so those shaders are built once, in the background, while the
 * Build Lab is idle, and every later box, ring or spark reuses them.
 */
const KEEP = [
  new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
  new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, toneMapped: false }),
  new THREE.MeshBasicMaterial({ toneMapped: false }),
];

export function WarmShaders() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const holder = new THREE.Scene();
    const shape = new THREE.BoxGeometry(0.01, 0.01, 0.01);
    holder.add(new THREE.Mesh(shape, KEEP[0]), new THREE.Mesh(shape, KEEP[1]), new THREE.InstancedMesh(shape, KEEP[2], 1));
    let gone = false;
    // Built with the real scene's lights and shadows, since those are part of what makes a shader.
    const warm = () => { if (!gone) gl.compileAsync(holder, camera, scene).catch(() => {}); };
    const t = setTimeout(warm, 1500);
    return () => { gone = true; clearTimeout(t); shape.dispose(); };
  }, [gl, scene, camera]);
  return null;
}

/** A ring that bursts outward where a part has just been installed. */
function Pulse({ at, size }: { at: V3; size: number }) {
  const { glow } = useContext(LookContext);
  const mesh = useRef<THREE.Mesh>(null);
  const t = useRef(0);
  useFrame((three, dt) => {
    const m = mesh.current;
    if (!m) return;
    if (t.current < 1) three.invalidate();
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
  gpu: "gpu-mid", psu: "psu-750", c24: "c24", ccpu: "ccpu", cpcie: "cpcie", cfp: "cfp", cfan: "cfan", cusb: "cusb", caudio: "caudio", display: "disp-gpu",
};

interface RigProps {
  installed: Installed;
  fx: Fx;
  psuSwitch?: number;
  runId?: number;
  ghost?: { slot: Slot; len?: number; snap?: boolean; bad?: boolean } | null;
  pulse?: { slot: Slot; len?: number; n: number } | null;
  onGhost?: () => void;
  /** Pointing and clicking on parts and sockets, when the scene allows it. */
  spots?: { list: Spot[]; hover: Slot | null; onHover: (slot: Slot | null) => void; onPick: (slot: Slot) => void } | null;
}

/** The top-front corner of the box that marks where a slot is: a clear spot to hang a callout from. */
export function ghostTip(slot: Slot, len: number | undefined, xr: number, top: number): V3 | null {
  const g = slotBox(slot, len, xr, top);
  return g && [g.at[0], g.at[1] + g.size[1] / 2, g.at[2] + g.size[2] / 2];
}

export function PCRig({ installed: ins, fx, psuSwitch = 230, runId = 0, ghost, pulse, onGhost, spots }: RigProps) {
  const root = useRef<THREE.Group>(null);
  const shake = useRef(0);
  useEffect(() => { if (fx.boom) shake.current = 0.5; else if (fx.sparks) shake.current = 0.08; }, [fx.boom, fx.sparks]);
  useFrame((three, dt) => {
    if (!root.current) return;
    shake.current *= Math.pow(0.02, dt);
    const a = shake.current > 0.002 ? shake.current : 0;
    if (a) three.invalidate();
    root.current.position.set((Math.random() - 0.5) * a, (Math.random() - 0.5) * a, 0);
  });

  const mobo = partById(ins.mobo), gpu = partById(ins.gpu), psu = partById(ins.psu);
  const on = fx.fans, boom = fx.boom;
  const kind = partById(ins.case)?.caseKind ?? "mid";
  const { xr, top } = CASES[kind], len = gpu?.len;
  const cooler = partById(ins.cooler), drive = partById(ins.hdd);
  const cool = on && !!ins.cfan; // the cooler's fan only turns when its lead is plugged in
  const radFans = cooler?.rad ?? 2;
  const radAt: V3 = [M[0] + 0.25 + (radFans - 2) * 0.62, top - 0.2, 0.9];
  // Cables hug the front wall, so they follow it when the case gets narrower.
  const cables = useMemo(() => {
    const edge = Math.min(1.3, xr - 0.25), plug = gpuPlug(len);
    return {
      c24: [[-0.8, -1.42, 1.0], [edge - 0.05, -1.6, 0.7], [edge, 0.6, 0.45], [M[0] + 1.14, M[1] + 0.6, 0.3]] as V3[],
      ccpu: [[-2.0, -1.42, 0.4], [-2.18, 0.2, 0.12], [-2.05, 2.0, 0.2], [M[0] - 0.7, M[1] + 1.44, 0.26]] as V3[],
      cfp: [[xr - 0.05, -1.3, 0.6], [(xr + 0.25) / 2 + 0.2, -1.5, 0.2], [M[0] + 1.0, M[1] - 1.42, 0.2]] as V3[],
      pcie: [[-0.9, -1.42, 1.1], [edge - 0.35, -1.0, 1.3], [edge - 0.45, -0.1, 1.5], plug] as V3[],
      tubes: [-0.1, 0.1].map((d) => [[CPU_XY[0] + 0.4, CPU_XY[1] + d, 0.45], [CPU_XY[0] + 0.75, CPU_XY[1] + 0.5, 0.9], [M[0] + 1.0 + d, top - 0.5, 0.9], [M[0] + 0.9 + d, top - 0.32, 0.9]] as V3[]),
      sata: [SATA_PORT, [xr - 0.6, -1.4, 0.15], drivePlug(xr, 0.2)] as V3[],
      satap: [[-0.76, -1.75, 0.5], [(xr - 1.75) / 2, -1.8, 0.35], drivePlug(xr, -0.25)] as V3[],
      fan: [[CPU_XY[0] + 0.25, CPU_XY[1] + 0.45, 0.5], [M[0] + 0.2, M[1] + 1.3, 0.4], FAN_HDR] as V3[],
      usb: [[xr - 0.05, -1.05, 0.8], [(xr - 0.2) / 2, -1.25, 0.35], [USB_HDR[0], -1.2, 0.2], USB_HDR] as V3[],
      audio: [[xr - 0.05, -1.2, 0.4], [0.3, -1.3, 0.1], [-1.2, -1.3, 0.1], [AUDIO_HDR[0], -1.2, 0.12], AUDIO_HDR] as V3[],
    };
  }, [xr, top, len]);
  const g = ghost ? slotBox(ghost.slot, ghost.len, xr, top) : null;
  const p = pulse ? slotBox(pulse.slot, pulse.len, xr, top) : null;

  // Anything that changes how a part looks. When it changes, every merged part is rebuilt.
  const look = useContext(LookContext);
  const sig = `${on}|${cool}|${fx.hot}|${psuSwitch}|${!!ins.cpcie}|${look.body}|${look.glow}|${look.cable}`;

  return (
    <StaticSig.Provider value={sig}>
    <group ref={root}>
      <Static sig={kind}><CaseModel kind={kind} on={on} /></Static>
      {ins.standoffs && <Mount at={[M[0], M[1], 0.05]} boom={boom}><Standoffs /></Mount>}
      {mobo && <Mount key={mobo.id} at={M} boom={boom}><Motherboard on={on} socket={mobo.socket} ddr4={mobo.ramType === "DDR4"} /></Mount>}
      {ins.cpu && <Mount key={ins.cpu} at={[...CPU_XY, 0.19]} boom={boom}><Cpu hot={fx.hot} socket={partById(ins.cpu)?.socket} /></Mount>}
      {ins.paste && <Mount at={[...CPU_XY, 0.245]} boom={boom}><Paste /></Mount>}
      {ins.cooler && <Mount key={ins.cooler} at={[...CPU_XY, 0.24]} boom={boom}><Cooler on={cool} tall={cooler?.tall} aio={cooler?.aio} /></Mount>}
      {cooler?.aio && <Mount key={`rad${kind}${radFans}`} at={radAt} boom={boom}><Radiator on={cool} fans={radFans} /></Mount>}
      {cooler?.aio && cables.tubes.map((pts, i) => <Mount key={`tube${i}${kind}`} at={pts[0]} boom={boom}><Cable pts={pts} radius={0.055} color="#0e0e10" /></Mount>)}
      {ins.wifi && <Mount key={ins.wifi} at={WIFI_AT} boom={boom}><WifiCard sound={ins.wifi === "sound"} /></Mount>}
      {ins.ioshield && <Mount at={IO_AT} boom={boom}><IoShield /></Mount>}
      {ins.topfans && <Mount key={`top${kind}`} at={[M[0] + 0.25, top - 0.12, 0.9]} boom={boom}>
        {[-0.62, 0.62].map((x) => <group key={x} position={[x, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}><Fan r={0.54} on={on} square /></group>)}
      </Mount>}
      {ins.fans && <Mount key={`fans${kind}`} at={fansAt(xr)} boom={boom}>
        {[0.75, -0.6].map((y) => <group key={y} position={[0, y, 0]} rotation={[0, -Math.PI / 2, 0]}><Fan r={0.58} on={on} square /></group>)}
      </Mount>}
      {ins.ram && <Mount key={ins.ram} at={[M[0] + 0.81, M[1] + 0.75, 0.2]} boom={boom}><Ram ddr4={partById(ins.ram)?.ramType === "DDR4"} on={on} /></Mount>}
      {ins.ssd && <Mount at={[M[0], M[1] + 0.18, 0.17]} boom={boom}><Ssd /></Mount>}
      {gpu && <Mount key={gpu.id} at={gpuAt(len)} boom={boom}><Gpu len={len} on={on && (!!ins.cpcie || gpu.needsPower === false)} /></Mount>}
      {drive && <Mount key={`${drive.id}${kind}`} at={drive.id === "hdd" ? hddAt(xr) : [xr - 0.75, -2.07, 0.75]} boom={boom}>
        {drive.id === "hdd" ? <Hdd /> : <group><B p={[0, -0.13, 0]} s={[0.9, 0.2, 1.2]} c="#8e9096" m={0.7} r={0.4} /><Ssd25 /></group>}
      </Mount>}
      {ins.csata && <Mount key={`sata${kind}`} at={cables.sata[0]} boom={boom}><Cable pts={cables.sata} radius={0.025} color="#c0392b" plug={[0.16, 0.07, 0.1]} both /></Mount>}
      {ins.csatap && <Mount key={`satap${kind}`} at={cables.satap[0]} boom={boom}><Cable pts={cables.satap} radius={0.035} plug={[0.26, 0.07, 0.1]} /></Mount>}
      {ins.cfan && <Mount at={cables.fan[0]} boom={boom}><Cable pts={cables.fan} radius={0.018} color="#2b2d31" plug={[0.1, 0.06, 0.08]} /></Mount>}
      {ins.cusb && <Mount key={`usb${kind}`} at={cables.usb[0]} boom={boom}><Cable pts={cables.usb} radius={0.045} color="#27406b" plug={[0.24, 0.1, 0.14]} /></Mount>}
      {ins.caudio && <Mount key={`audio${kind}`} at={cables.audio[0]} boom={boom}><Cable pts={cables.audio} radius={0.022} color="#4f6f52" plug={[0.14, 0.08, 0.1]} /></Mount>}
      {psu && <Mount key={psu.id} at={PSU_AT} boom={boom}><Psu manual={psu.manualSwitch} on={on} sw={psuSwitch} tier={[450, 550, 750, 1000].indexOf(psu.watts ?? 750)} /></Mount>}
      {ins.c24 && <Mount key={`c24${kind}`} at={cables.c24[0]} boom={boom}><Cable pts={cables.c24} radius={0.06} plug={[0.15, 0.56, 0.16]} /></Mount>}
      {ins.ccpu && <Mount at={cables.ccpu[0]} boom={boom}><Cable pts={cables.ccpu} plug={[0.27, 0.13, 0.14]} /></Mount>}
      {ins.cpcie && <Mount key={`pcie${len}${kind}`} at={cables.pcie[0]} boom={boom}><Cable pts={cables.pcie} plug={[0.3, 0.13, 0.12]} /></Mount>}
      {ins.cfp && <Mount key={`cfp${kind}`} at={cables.cfp[0]} boom={boom}><Cable pts={cables.cfp} radius={0.03} color="#636366" plug={[0.3, 0.08, 0.1]} /></Mount>}

      {spots && <Spots {...spots} />}
      {p && <Pulse key={pulse!.n} at={p.at} size={Math.max(...p.size) * 0.45} />}
      {g && <Ghost key={ghost!.slot} at={g.at} size={g.size} snap={ghost!.snap} bad={ghost!.bad} onClick={onGhost} />}
      {fx.sparks && <Sparks key={`s${runId}`} at={boom ? PSU_AT : SMOKE_AT.mobo} n={boom ? 110 : 50} speed={boom ? 9 : 4} bursts={boom ? 1 : 5} />}
      {fx.smoke && <Smoke key={`k${runId}${fx.smoke}`} at={SMOKE_AT[fx.smoke]} dark={fx.smoke === "psu"} />}
    </group>
    </StaticSig.Provider>
  );
}
