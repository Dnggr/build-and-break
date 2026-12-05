"use client";
import { createContext, ReactNode, useContext, useLayoutEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Changes whenever something that alters a part's look changes (power, heat, colours).
 * Every <Static> rebuilds its merged copy when it does.
 */
export const StaticSig = createContext("");

/**
 * Draws its children as a few merged meshes, one per material, instead of one mesh per box.
 * A part made of 80 boxes in 8 colours becomes 8 draw calls, which is what keeps weak phones smooth.
 * Anything inside a group marked `userData.live` (a spinning fan rotor) is left alone.
 * The originals stay in the scene, hidden, so React can keep updating them.
 */
export function Static({ children, sig = "" }: { children: ReactNode; sig?: string }) {
  const root = useRef<THREE.Group>(null);
  const shared = useContext(StaticSig);
  const invalidate = useThree((s) => s.invalidate);
  const key = `${shared}#${sig}`;

  useLayoutEffect(() => {
    const g = root.current;
    if (!g) return;
    g.updateWorldMatrix(true, true);
    const toLocal = g.matrixWorld.clone().invert();
    const buckets = new Map<string, { mat: THREE.Material; cast: boolean; receive: boolean; geos: THREE.BufferGeometry[] }>();
    const hidden: THREE.Mesh[] = [];
    const m = new THREE.Matrix4();
    const walk = (o: THREE.Object3D) => {
      if (o.userData.live || !o.visible) return;
      if (o instanceof THREE.Mesh && !Array.isArray(o.material) && o.geometry.index) {
        const geo = new THREE.BufferGeometry();
        for (const name of ["position", "normal", "uv"]) { const a = o.geometry.getAttribute(name); if (a) geo.setAttribute(name, a.clone()); } // copies: the box shape is shared by every part
        geo.setIndex(o.geometry.index);
        geo.applyMatrix4(m.multiplyMatrices(toLocal, o.matrixWorld));
        const k = `${o.material.uuid}|${o.castShadow}|${o.receiveShadow}`;
        let b = buckets.get(k);
        if (!b) buckets.set(k, (b = { mat: o.material, cast: o.castShadow, receive: o.receiveShadow, geos: [] }));
        b.geos.push(geo);
        hidden.push(o);
      }
      o.children.forEach(walk);
    };
    g.children.forEach(walk);

    const merged: THREE.Mesh[] = [];
    for (const b of buckets.values()) {
      const geo = b.geos.length > 1 ? mergeGeometries(b.geos) : b.geos[0];
      if (b.geos.length > 1) b.geos.forEach((x) => x.dispose());
      if (!geo) continue;
      const mesh = new THREE.Mesh(geo, b.mat);
      mesh.castShadow = b.cast; mesh.receiveShadow = b.receive;
      merged.push(mesh);
      g.add(mesh);
    }
    hidden.forEach((h) => { h.visible = false; });
    invalidate();
    return () => {
      merged.forEach((mesh) => { g.remove(mesh); mesh.geometry.dispose(); });
      hidden.forEach((h) => { h.visible = true; });
    };
  }, [key, invalidate]);

  return <group ref={root}>{children}</group>;
}
