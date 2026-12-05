import type { Slot } from "./parts";

/**
 * Filled in by the 3D scene. Gives the on-screen position of a slot,
 * so a part dragged over the page can snap to it.
 */
export const projector: { fn: null | ((slot: Slot, big?: boolean) => { x: number; y: number } | null) } = { fn: null };
