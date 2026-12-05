import type { Slot } from "./parts";

/**
 * Filled in by the 3D scene. `fn` gives the position of a slot on the page, so a part
 * dragged over it can snap into place. `point` gives the position of any spot in the
 * scene, measured from the top-left of the 3D view, for the callouts drawn over it.
 */
export const projector: {
  fn: null | ((slot: Slot, len?: number) => { x: number; y: number } | null);
  point: null | ((at: [number, number, number]) => { x: number; y: number } | null);
} = { fn: null, point: null };
