"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { canInstall, Installed, partById, removeSlot, Slot } from "./parts";
import { evaluate, Outcome } from "./sim";
import { setMuted, sfx } from "./sound";

export interface Fx { fans: boolean; hot: boolean; boom: boolean; sparks: boolean; smoke: null | "psu" | "mobo" | "cpu" }
const FX0: Fx = { fans: false, hot: false, boom: false, sparks: false, smoke: null };

interface Game {
  installed: Installed;
  psuSwitch: 115 | 230;
  selected: string | null;
  phase: "build" | "run" | "result";
  outcome: Outcome | null;
  gain: { xp: number; isNew: boolean } | null;
  fx: Fx;
  runId: number;
  toast: { msg: string; id: number } | null;
  // saved on this device
  xp: number;
  discovered: string[];
  quizzes: string[];
  missions: string[];
  muted: boolean;

  select: (id: string | null) => void;
  install: (id: string) => void;
  remove: (slot: Slot) => void;
  setSwitch: (v: 115 | 230) => void;
  power: () => void;
  back: () => void;
  resetBuild: () => void;
  say: (msg: string) => void;
  clearToast: () => void;
  toggleMute: () => void;
  award: (list: "quizzes" | "missions", id: string, xp: number) => void;
}

let timers: ReturnType<typeof setTimeout>[] = [];
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

export const useGame = create<Game>()(
  persist(
    (set, get) => ({
      installed: {}, psuSwitch: 115, selected: null, phase: "build", outcome: null, gain: null,
      fx: FX0, runId: 0, toast: null,
      xp: 0, discovered: [], quizzes: [], missions: [], muted: false,

      select: (id) => set({ selected: id }),
      say: (msg) => set({ toast: { msg, id: Date.now() } }),
      clearToast: () => set({ toast: null }),

      install: (id) => {
        const part = partById(id);
        if (!part || get().phase !== "build") return;
        const base = get().installed[part.slot] ? removeSlot(get().installed, part.slot) : get().installed;
        const check = canInstall(part, base);
        if (!check.ok) { sfx.deny(); get().say(check.reason); return; }
        sfx.click();
        set({ installed: { ...base, [part.slot]: id }, selected: null, toast: null, ...(part.manualSwitch ? { psuSwitch: 115 as const } : {}) });
      },
      remove: (slot) => {
        if (get().phase !== "build") return;
        if (slot === "standoffs" && get().installed.mobo) { sfx.deny(); get().say("The motherboard is sitting on the standoffs. Remove the motherboard first."); return; }
        set({ installed: removeSlot(get().installed, slot) });
      },
      setSwitch: (v) => { sfx.click(); set({ psuSwitch: v }); },

      power: () => {
        if (get().phase !== "build") return;
        clearTimers();
        const o = evaluate(get().installed, get().psuSwitch);
        set({ phase: "run", outcome: o, selected: null, fx: FX0, runId: get().runId + 1, toast: null });
        const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
        const fx = (p: Partial<Fx>) => set((s) => ({ fx: { ...s.fx, ...p } }));
        const finish = (ms: number) => at(ms, () => {
          const isNew = !get().discovered.includes(o.id);
          const xp = o.kind === "success" ? (isNew ? 100 : 20) : isNew ? 25 : 0;
          set((s) => ({ phase: "result", gain: { xp, isNew }, xp: s.xp + xp, discovered: isNew ? [...s.discovered, o.id] : s.discovered }));
        });
        const spinUp = () => { fx({ fans: true }); sfx.fans(); };
        const powerOff = (ms: number) => at(ms, () => { fx({ fans: false }); sfx.off(); });
        sfx.click();
        switch (o.kind) {
          case "dead": finish(1100); break;
          case "explode": at(350, () => { fx({ boom: true, sparks: true, smoke: "psu" }); sfx.boom(); }); finish(2800); break;
          case "short": at(250, () => { fx({ sparks: true, smoke: "mobo" }); sfx.zap(); }); finish(2400); break;
          case "fans": spinUp(); finish(2500); break;
          case "beep": spinUp(); at(1000, () => sfx.beep(3)); finish(3000); break;
          case "nodisplay": spinUp(); at(1000, () => sfx.beep()); finish(2600); break;
          case "cook": spinUp(); at(700, () => fx({ hot: true, smoke: "cpu" })); powerOff(2100); finish(2700); break;
          case "overheat": spinUp(); at(1000, () => sfx.beep()); at(2100, () => fx({ hot: true, smoke: "cpu" })); powerOff(3600); finish(4100); break;
          case "shutdown": spinUp(); at(1000, () => sfx.beep()); powerOff(2800); finish(3300); break;
          case "noboot": spinUp(); at(1000, () => sfx.beep()); finish(2600); break;
          case "success": spinUp(); at(1000, () => sfx.beep()); at(1900, () => sfx.chime()); finish(2600); break;
        }
      },
      back: () => {
        clearTimers();
        const blown = get().outcome?.kind === "explode";
        set({ phase: "build", outcome: null, gain: null, fx: FX0, ...(blown ? { installed: {}, psuSwitch: 115 as const } : {}) });
      },
      resetBuild: () => { clearTimers(); set({ installed: {}, psuSwitch: 115, selected: null, phase: "build", outcome: null, gain: null, fx: FX0 }); },

      toggleMute: () => { const muted = !get().muted; setMuted(muted); set({ muted }); },
      award: (list, id, xp) => { if (!get()[list].includes(id)) set((s) => ({ [list]: [...s[list], id], xp: s.xp + xp })); },
    }),
    {
      name: "build-and-break",
      skipHydration: true,
      partialize: (s) => ({ xp: s.xp, discovered: s.discovered, quizzes: s.quizzes, missions: s.missions, muted: s.muted }),
      onRehydrateStorage: () => (s) => { if (s) setMuted(s.muted); },
    },
  ),
);
