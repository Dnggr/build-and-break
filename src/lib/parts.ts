export type Slot =
  | "standoffs" | "mobo" | "cpu" | "paste" | "cooler" | "ram" | "ssd" | "gpu" | "psu"
  | "c24" | "ccpu" | "cpcie" | "cfp" | "display";

export type Installed = Partial<Record<Slot, string>>;

export interface Part {
  id: string;
  slot: Slot;
  name: string;
  tag: string;
  blurb: string;
  socket?: "AM5" | "LGA1700";
  ramType?: "DDR4" | "DDR5";
  tdp?: number;
  igpu?: boolean;
  draw?: number;
  watts?: number;
  manualSwitch?: boolean;
  big?: boolean;
}

export const PARTS: Part[] = [
  { id: "standoffs", slot: "standoffs", name: "Brass standoffs", tag: "9 small spacers",
    blurb: "Spacers that hold the motherboard a few millimetres off the metal case, so the solder points on its back never touch metal." },
  { id: "mb-am5", slot: "mobo", name: "Aero B650 motherboard", tag: "AM5 socket · DDR5 memory", socket: "AM5", ramType: "DDR5",
    blurb: "The main board. Every other part plugs into it. Its socket and memory type decide which CPU and RAM will fit." },
  { id: "mb-lga", slot: "mobo", name: "Slate B760 motherboard", tag: "LGA1700 socket · DDR4 memory", socket: "LGA1700", ramType: "DDR4",
    blurb: "The main board. Every other part plugs into it. Its socket and memory type decide which CPU and RAM will fit." },
  { id: "cpu-am5", slot: "cpu", name: "Vega 7 processor", tag: "AM5 · 8 cores · 105 W · no built-in graphics", socket: "AM5", tdp: 105, igpu: false,
    blurb: "The brain of the PC. This one has no built-in graphics, so it needs a graphics card to show a picture." },
  { id: "cpu-lga", slot: "cpu", name: "Onyx 5 processor", tag: "LGA1700 · 6 cores · 65 W · built-in graphics", socket: "LGA1700", tdp: 65, igpu: true,
    blurb: "The brain of the PC. This one has built-in graphics, so it can show a picture through the motherboard's video port." },
  { id: "paste", slot: "paste", name: "Thermal paste", tag: "Pea-sized dot",
    blurb: "Fills the microscopic gaps between the CPU and the cooler so heat can move across. Without it the CPU overheats." },
  { id: "cooler", slot: "cooler", name: "Air cooler", tag: "Heatsink + 120 mm fan",
    blurb: "Pulls heat out of the CPU. A modern CPU without a cooler overheats within seconds." },
  { id: "ram-ddr5", slot: "ram", name: "16 GB DDR5 memory kit", tag: "2 × 8 GB · DDR5", ramType: "DDR5",
    blurb: "Short-term working memory. DDR4 and DDR5 have the notch in different places, so they only fit their own kind of slot." },
  { id: "ram-ddr4", slot: "ram", name: "16 GB DDR4 memory kit", tag: "2 × 8 GB · DDR4", ramType: "DDR4",
    blurb: "Short-term working memory. DDR4 and DDR5 have the notch in different places, so they only fit their own kind of slot." },
  { id: "ssd", slot: "ssd", name: "1 TB NVMe SSD", tag: "M.2 stick",
    blurb: "Long-term storage. The operating system lives here. Without a drive the PC turns on but has nothing to start." },
  { id: "gpu-mid", slot: "gpu", name: "Nova 60 graphics card", tag: "200 W · needs PCIe power", draw: 200,
    blurb: "Draws the picture. It takes more power than the slot can give, so it needs its own cable from the power supply." },
  { id: "gpu-big", slot: "gpu", name: "Titan 90 graphics card", tag: "450 W · needs PCIe power", draw: 450, big: true,
    blurb: "A very powerful, very hungry graphics card. Check that the power supply can feed it." },
  { id: "psu-450", slot: "psu", name: "Budget 450 W power supply", tag: "450 W · manual voltage switch", watts: 450, manualSwitch: true,
    blurb: "Turns wall power into the voltages the parts need. This cheap unit has a red switch that must match your wall voltage." },
  { id: "psu-750", slot: "psu", name: "750 W Gold power supply", tag: "750 W · automatic voltage", watts: 750,
    blurb: "Turns wall power into the voltages the parts need. This one adapts to any wall voltage by itself." },
  { id: "c24", slot: "c24", name: "24-pin motherboard power", tag: "Power supply → motherboard",
    blurb: "The big cable that powers the motherboard. Without it nothing turns on." },
  { id: "ccpu", slot: "ccpu", name: "8-pin CPU power", tag: "Power supply → top of motherboard",
    blurb: "A separate cable just for the CPU. People forget it often, and the PC then spins its fans but never starts." },
  { id: "cpcie", slot: "cpcie", name: "PCIe graphics power", tag: "Power supply → graphics card",
    blurb: "Extra power for the graphics card. Without it the card stays dark." },
  { id: "cfp", slot: "cfp", name: "Front-panel connector", tag: "Case power button → motherboard",
    blurb: "Thin wires from the case's power button to the motherboard. Without them the button does nothing." },
  { id: "disp-gpu", slot: "display", name: "Monitor into graphics card", tag: "Video cable → graphics card port",
    blurb: "When a graphics card is installed, the monitor should plug into the card, not the motherboard." },
  { id: "disp-mobo", slot: "display", name: "Monitor into motherboard", tag: "Video cable → motherboard port",
    blurb: "The motherboard's video port only works if the CPU has built-in graphics." },
];

export const partById = (id?: string | null) => PARTS.find((p) => p.id === id);

export const GROUPS: { title: string; slots: Slot[] }[] = [
  { title: "Case prep", slots: ["standoffs"] },
  { title: "Motherboard", slots: ["mobo"] },
  { title: "Processor", slots: ["cpu"] },
  { title: "Thermal paste", slots: ["paste"] },
  { title: "Cooler", slots: ["cooler"] },
  { title: "Memory", slots: ["ram"] },
  { title: "Storage", slots: ["ssd"] },
  { title: "Graphics card", slots: ["gpu"] },
  { title: "Power supply", slots: ["psu"] },
  { title: "Cables", slots: ["c24", "ccpu", "cpcie", "cfp"] },
  { title: "Monitor", slots: ["display"] },
];

export const ALL_SLOTS = GROUPS.flatMap((g) => g.slots);

/** Slots that have to come out when the key slot is removed. */
const DEPENDENTS: Partial<Record<Slot, Slot[]>> = {
  mobo: ["cpu", "ram", "ssd", "gpu", "c24", "ccpu", "cfp", "display"],
  cpu: ["paste", "cooler"],
  gpu: ["cpcie"],
  psu: ["c24", "ccpu", "cpcie"],
};

export function removeSlot(installed: Installed, slot: Slot): Installed {
  const next = { ...installed };
  const drop = (s: Slot) => {
    delete next[s];
    DEPENDENTS[s]?.forEach(drop);
  };
  delete next[slot];
  DEPENDENTS[slot]?.forEach(drop);
  if (!next.gpu && next.display === "disp-gpu") delete next.display;
  return next;
}

export function canInstall(part: Part, ins: Installed): { ok: true } | { ok: false; reason: string } {
  const no = (reason: string) => ({ ok: false as const, reason });
  const mobo = partById(ins.mobo);
  const needMobo = () => (mobo ? null : no("Install a motherboard first. This part plugs into it."));
  switch (part.slot) {
    case "standoffs":
      return ins.mobo ? no("Standoffs go under the motherboard. Remove the motherboard first.") : { ok: true };
    case "cpu":
      if (!mobo) return needMobo()!;
      if (part.socket !== mobo.socket)
        return no(`Doesn't fit. This CPU is ${part.socket} but the board's socket is ${mobo.socket}. Never force a CPU: bent pins kill it.`);
      return { ok: true };
    case "paste":
      if (!ins.cpu) return no("Thermal paste goes on top of the CPU. Install a CPU first.");
      if (ins.cooler) return no("The cooler is in the way. Remove it to apply paste.");
      return { ok: true };
    case "cooler":
      return ins.cpu ? { ok: true } : no("The cooler sits on the CPU. Install a CPU first.");
    case "ram":
      if (!mobo) return needMobo()!;
      if (part.ramType !== mobo.ramType)
        return no(`Doesn't fit. This is ${part.ramType} but the board takes ${mobo.ramType}. The notch is in a different place.`);
      return { ok: true };
    case "ssd":
    case "gpu":
    case "cfp":
      return needMobo() ?? { ok: true };
    case "c24":
    case "ccpu":
      if (!ins.psu) return no("This cable comes from the power supply. Install one first.");
      return needMobo() ?? { ok: true };
    case "cpcie":
      if (!ins.psu) return no("This cable comes from the power supply. Install one first.");
      return ins.gpu ? { ok: true } : no("There is no graphics card to plug this into yet.");
    case "display":
      if (part.id === "disp-gpu") return ins.gpu ? { ok: true } : no("There is no graphics card to plug the monitor into.");
      return needMobo() ?? { ok: true };
    default:
      return { ok: true };
  }
}
