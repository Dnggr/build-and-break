"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { canInstall, groupOf, Installed, Part, partById, removeSlot, Slot, swapIn, without } from "./parts";
import { evaluate, nextHint, Outcome } from "./sim";
import { setMuted, sfx } from "./sound";

export interface Fx { screen: boolean; fans: boolean; hot: boolean; boom: boolean; sparks: boolean; smoke: null | "psu" | "mobo" | "cpu" | "gpu" }
export const THEMES = ["paper", "blueprint", "graphite", "field"] as const;
export const LOOK0 = { body: "#f5f5f7", glow: "#3aa0ff", cable: "#1d1d1f" };
export type Look = typeof LOOK0;
const EMPTY: Installed = { case: "case-mid" };
export type Theme = (typeof THEMES)[number];
/** What the callouts in the 3D view name: the installed parts, the motherboard's sockets, or nothing. */
export const LABEL_MODES = ["parts", "ports", "off"] as const;
export type LabelMode = (typeof LABEL_MODES)[number];
const applyTheme = (t: Theme) => { if (typeof document !== "undefined") document.documentElement.dataset.theme = t; };

const FX0: Fx = { screen: false, fans: false, hot: false, boom: false, sparks: false, smoke: null };

interface Game {
  installed: Installed;
  psuSwitch: 115 | 230;
  selected: string | null;
  phase: "build" | "run" | "result";
  outcome: Outcome | null;
  isNew: boolean;
  focus: Slot | null;
  openGroup: string | null;
  dragId: string | null;
  snap: boolean;
  fx: Fx;
  runId: number;
  toast: { msg: string; id: number } | null;
  // saved on this device
  theme: Theme;
  discovered: string[];
  quizzes: string[];
  missions: string[];
  muted: boolean;
  labelMode: LabelMode;
  look: Look;
  pulse: { slot: Slot; len?: number; n: number } | null;

  select: (id: string | null) => void;
  toggleGroup: (title: string, slots: Slot[]) => void;
  setDrag: (id: string | null) => void;
  setSnap: (snap: boolean) => void;
  why: (id: string) => string | null;
  setTheme: (t: Theme) => void;
  install: (id: string) => void;
  remove: (slot: Slot) => void;
  setSwitch: (v: 115 | 230) => void;
  power: () => void;
  back: () => void;
  resetBuild: () => void;
  say: (msg: string) => void;
  clearToast: () => void;
  toggleMute: () => void;
  cycleLabels: () => void;
  hint: () => void;
  focusSlot: (slot: Slot) => void;
  setLook: (key: keyof Look, color: string) => void;
  mark: (list: "quizzes" | "missions", id: string) => void;
}

/** The build `part` is checked against: everything except whatever is in its own slot. The case is checked against all of it. */
const swapBase = (ins: Installed, part: Part) => (part.slot === "case" ? ins : without(ins, part.slot));

let timers: ReturnType<typeof setTimeout>[] = [];
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

export const useGame = create<Game>()(
  persist(
    (set, get) => ({
      installed: EMPTY, look: LOOK0, pulse: null, psuSwitch: 115, selected: null, phase: "build", outcome: null, isNew: false,
      focus: null, openGroup: "Case", dragId: null, snap: false,
      fx: FX0, runId: 0, toast: null,
      theme: "paper", discovered: [], quizzes: [], missions: [], muted: false, labelMode: "parts",

      select: (id) => set({ selected: id, ...(id && partById(id) ? { focus: partById(id)!.slot } : {}) }),
      toggleGroup: (title, slots) => {
        const open = get().openGroup === title ? null : title;
        set({ openGroup: open, selected: null, focus: open && slots.length === 1 ? slots[0] : null });
      },
      setDrag: (id) => set(id ? { dragId: id, selected: id, snap: false, focus: partById(id)?.slot ?? null } : { dragId: null, snap: false }),
      setSnap: (snap) => set({ snap }),
      why: (id) => {
        const part = partById(id);
        if (!part) return "Unknown part.";
        const check = canInstall(part, swapBase(get().installed, part));
        return check.ok ? null : check.reason;
      },
      setTheme: (theme) => { applyTheme(theme); set({ theme }); },
      say: (msg) => set({ toast: { msg, id: Date.now() } }),
      clearToast: () => set({ toast: null }),

      install: (id) => {
        const part = partById(id);
        if (!part || get().phase !== "build") return;
        const check = canInstall(part, swapBase(get().installed, part));
        if (!check.ok) { sfx.deny(); get().say(check.reason); return; }
        sfx.click();
        const { next, dropped } = swapIn(get().installed, part);
        set({ installed: next, selected: null, toast: null, pulse: { slot: part.slot, len: part.len, n: Date.now() }, ...(part.manualSwitch ? { psuSwitch: 115 as const } : {}) });
        if (dropped.length) get().say(`${dropped.join(" and ")} came out: ${dropped.length > 1 ? "they do" : "it does"} not fit the ${part.name}.`);
      },
      remove: (slot) => {
        if (get().phase !== "build" || slot === "case") return;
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
          set((s) => ({ phase: "result", isNew, discovered: isNew ? [...s.discovered, o.id] : s.discovered }));
        });
        const spinUp = () => { fx({ fans: true }); sfx.fans(); };
        const powerOff = (ms: number) => at(ms, () => { fx({ fans: false, screen: false }); sfx.off(); });
        const post = () => at(1000, () => { sfx.beep(); fx({ screen: true }); });
        sfx.click();
        switch (o.kind) {
          case "dead": finish(1100); break;
          case "explode": at(350, () => { fx({ boom: true, sparks: true, smoke: "psu" }); sfx.boom(); }); finish(2800); break;
          case "short": at(250, () => { fx({ sparks: true, smoke: "mobo" }); sfx.zap(); }); finish(2400); break;
          case "fans": spinUp(); finish(2500); break;
          case "beep": spinUp(); at(1000, () => sfx.beep(3)); finish(3000); break;
          case "nodisplay": spinUp(); post(); finish(3200); break;
          case "cook": spinUp(); at(700, () => fx({ hot: true, smoke: "cpu" })); powerOff(2100); finish(2700); break;
          case "overheat": spinUp(); post(); at(2300, () => fx({ hot: !o.hotspot, smoke: o.hotspot ?? "cpu" })); powerOff(3900); finish(4500); break;
          case "shutdown": spinUp(); post(); powerOff(2900); finish(3500); break;
          case "noboot": spinUp(); post(); finish(4200); break;
          case "success": spinUp(); post(); at(4200, () => sfx.chime()); finish(5600); break;
        }
      },
      back: () => {
        clearTimers();
        const blown = get().outcome?.kind === "explode";
        set({ phase: "build", outcome: null, fx: FX0, ...(blown ? { installed: { case: get().installed.case }, psuSwitch: 115 as const } : {}) });
      },
      resetBuild: () => { clearTimers(); set({ installed: { case: get().installed.case }, psuSwitch: 115, selected: null, phase: "build", outcome: null, fx: FX0, openGroup: "Case", focus: null }); },

      setLook: (key, color) => set({ look: { ...get().look, [key]: color } }),
      cycleLabels: () => set({ labelMode: LABEL_MODES[(LABEL_MODES.indexOf(get().labelMode) + 1) % LABEL_MODES.length] }),
      hint: () => {
        const { msg, slot } = nextHint(get().installed, get().psuSwitch);
        set({ toast: { msg, id: Date.now() }, ...(slot ? { openGroup: groupOf(slot), focus: slot, selected: null } : {}) });
      },
      focusSlot: (slot) => set({ focus: slot, selected: null, pulse: { slot, len: partById(get().installed.gpu)?.len, n: Date.now() } }),
      toggleMute: () => { const muted = !get().muted; setMuted(muted); set({ muted }); },
      mark: (list, id) => { if (!get()[list].includes(id)) set((s) => ({ [list]: [...s[list], id] })); },
    }),
    {
      name: "build-and-break",
      version: 3,
      // Version 3 saves the build and replaced the labels switch with three modes.
      migrate: (old) => {
        const o = old as Record<string, unknown>;
        return { ...o, labelMode: o.labels === false ? "off" : "parts" };
      },
      // A saved build may name parts that no longer exist; keep only the ones that do.
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<Game>;
        const kept = Object.entries(s.installed ?? {}).filter(([slot, id]) => partById(id)?.slot === slot);
        // Themes from before the drafting-sheet redesign fall back to the default one.
        const theme = THEMES.includes(s.theme as Theme) ? s.theme! : current.theme;
        return { ...current, ...s, theme, installed: { ...EMPTY, ...Object.fromEntries(kept) } };
      },
      skipHydration: true,
      partialize: (s) => ({ theme: s.theme, discovered: s.discovered, quizzes: s.quizzes, missions: s.missions, muted: s.muted, labelMode: s.labelMode, look: s.look, installed: s.installed, psuSwitch: s.psuSwitch }),
      onRehydrateStorage: () => (s) => { if (s) { setMuted(s.muted); applyTheme(s.theme); } },
    },
  ),
);
