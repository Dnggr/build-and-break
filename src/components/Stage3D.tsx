"use client";
import dynamic from "next/dynamic";

const Showcase = dynamic(() => import("./three/Showcase"), { ssr: false });

/** A 3D viewer for one model. Loads the 3D code only in the browser. */
export default function Stage3D({ kind, interactive = true, className = "" }: { kind: string; interactive?: boolean; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0">
        <Showcase kind={kind} interactive={interactive} />
      </div>
    </div>
  );
}
