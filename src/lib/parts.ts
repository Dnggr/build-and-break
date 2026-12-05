export type Slot =
  | "case" | "standoffs" | "mobo" | "cpu" | "paste" | "cooler" | "ram" | "ssd" | "hdd" | "gpu" | "psu"
  | "fans" | "wifi" | "c24" | "ccpu" | "cpcie" | "cfp" | "display";

export type Installed = Partial<Record<Slot, string>>;
export type CaseKind = "mid" | "full" | "compact";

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
  /** Graphics card length in scene units (1 = 100 mm). */
  len?: number;
  needsPower?: boolean;
  watts?: number;
  manualSwitch?: boolean;
  /** Heat a cooler can remove, in watts. */
  cools?: number;
  tall?: boolean;
  /** Liquid cooler with a radiator that mounts under the case roof. */
  aio?: boolean;
  caseKind?: CaseKind;
  maxGpu?: number;
  tallOk?: boolean;
}

const BOARD = "The main board. Every other part plugs into it. Its socket and memory type decide which CPU and RAM will fit.";
const RAM = "Short-term working memory. DDR4 and DDR5 have the notch in different places, so they only fit their own kind of slot.";
const PSU = "Turns wall power into the voltages the parts need. Its wattage has to cover every part, with room to spare.";

export const PARTS: Part[] = [
  { id: "case-mid", slot: "case", name: "Mid tower case", tag: "Fits most builds", caseKind: "mid", maxGpu: 3.2, tallOk: true,
    blurb: "The usual choice. Room for a long graphics card and a tall cooler." },
  { id: "case-full", slot: "case", name: "Full tower case", tag: "Biggest · extra front fans", caseKind: "full", maxGpu: 4, tallOk: true,
    blurb: "Lots of room and airflow. Easy to build in, but heavy and large on a desk." },
  { id: "case-compact", slot: "case", name: "Compact case", tag: "Small · tight clearances", caseKind: "compact", maxGpu: 2.6, tallOk: false,
    blurb: "Saves desk space. Long graphics cards and tall coolers do not fit, so check sizes before you buy." },

  { id: "standoffs", slot: "standoffs", name: "Brass standoffs", tag: "9 small spacers",
    blurb: "Spacers that hold the motherboard a few millimetres off the metal case, so the solder points on its back never touch metal." },
  { id: "mb-am5", slot: "mobo", name: "Aero B650 motherboard", tag: "AM5 socket · DDR5 memory", socket: "AM5", ramType: "DDR5", blurb: BOARD },
  { id: "mb-lga", slot: "mobo", name: "Slate B760 motherboard", tag: "LGA1700 socket · DDR4 memory", socket: "LGA1700", ramType: "DDR4", blurb: BOARD },
  { id: "mb-lga-ddr5", slot: "mobo", name: "Slate Z790 motherboard", tag: "LGA1700 socket · DDR5 memory", socket: "LGA1700", ramType: "DDR5", blurb: BOARD },

  { id: "cpu-am5-lo", slot: "cpu", name: "Vega 5 processor", tag: "AM5 · 6 cores · 65 W · built-in graphics", socket: "AM5", tdp: 65, igpu: true,
    blurb: "A cool-running processor with built-in graphics. It can show a picture without a graphics card." },
  { id: "cpu-am5", slot: "cpu", name: "Vega 7 processor", tag: "AM5 · 8 cores · 105 W · no built-in graphics", socket: "AM5", tdp: 105, igpu: false,
    blurb: "The brain of the PC. This one has no built-in graphics, so it needs a graphics card to show a picture." },
  { id: "cpu-am5-hi", slot: "cpu", name: "Vega 9 processor", tag: "AM5 · 16 cores · 170 W · no built-in graphics", socket: "AM5", tdp: 170, igpu: false,
    blurb: "A very fast, very hot processor. It needs a big cooler and a strong power supply." },
  { id: "cpu-lga", slot: "cpu", name: "Onyx 5 processor", tag: "LGA1700 · 6 cores · 65 W · built-in graphics", socket: "LGA1700", tdp: 65, igpu: true,
    blurb: "The brain of the PC. This one has built-in graphics, so it can show a picture through the motherboard's video port." },
  { id: "cpu-lga-hi", slot: "cpu", name: "Onyx 9 processor", tag: "LGA1700 · 14 cores · 125 W · built-in graphics", socket: "LGA1700", tdp: 125, igpu: true,
    blurb: "A fast processor with built-in graphics. It runs hotter than a small cooler can handle." },

  { id: "paste", slot: "paste", name: "Thermal paste", tag: "Pea-sized dot",
    blurb: "Fills the microscopic gaps between the CPU and the cooler so heat can move across. Without it the CPU overheats." },
  { id: "cooler", slot: "cooler", name: "Low-profile air cooler", tag: "Cools up to 110 W · fits any case", cools: 110,
    blurb: "A short cooler that fits anywhere. Fine for modest processors, too small for the hottest ones." },
  { id: "cooler-tower", slot: "cooler", name: "Tower air cooler", tag: "Cools up to 220 W · tall", cools: 220, tall: true,
    blurb: "A tall stack of fins on heat pipes. Cools almost any processor, but needs a case deep enough to close over it." },

  { id: "cooler-aio", slot: "cooler", name: "240 mm liquid cooler", tag: "Cools up to 300 W · needs roof space", cools: 300, aio: true,
    blurb: "A pump on the CPU pushes liquid through tubes to a radiator under the case roof, where two fans carry the heat away." },

  { id: "ram-ddr5", slot: "ram", name: "16 GB DDR5 memory kit", tag: "2 × 8 GB · DDR5", ramType: "DDR5", blurb: RAM },
  { id: "ram-ddr5-32", slot: "ram", name: "32 GB DDR5 memory kit", tag: "2 × 16 GB · DDR5", ramType: "DDR5", blurb: RAM },
  { id: "ram-ddr4", slot: "ram", name: "16 GB DDR4 memory kit", tag: "2 × 8 GB · DDR4", ramType: "DDR4", blurb: RAM },
  { id: "ram-ddr4-32", slot: "ram", name: "32 GB DDR4 memory kit", tag: "2 × 16 GB · DDR4", ramType: "DDR4", blurb: RAM },

  { id: "ssd", slot: "ssd", name: "1 TB NVMe SSD", tag: "M.2 stick · very fast",
    blurb: "Fast long-term storage that plugs straight into the motherboard. The operating system usually lives here." },
  { id: "hdd", slot: "hdd", name: "2 TB hard drive", tag: "3.5 inch · slow but roomy · optional",
    blurb: "A spinning disk with lots of cheap space. It needs a data cable to the motherboard and power from the power supply." },

  { id: "gpu-low", slot: "gpu", name: "Spark 30 graphics card", tag: "170 mm · 75 W · no power cable", draw: 75, len: 1.7, needsPower: false,
    blurb: "A small card that takes all its power from the motherboard slot. Good for light games and video." },
  { id: "gpu-mid", slot: "gpu", name: "Nova 60 graphics card", tag: "250 mm · 200 W · needs PCIe power", draw: 200, len: 2.5,
    blurb: "Draws the picture. It takes more power than the slot can give, so it needs its own cable from the power supply." },
  { id: "gpu-hi", slot: "gpu", name: "Nova 70 graphics card", tag: "270 mm · 300 W · needs PCIe power", draw: 300, len: 2.7,
    blurb: "A fast card that gives off a lot of heat. It needs fresh air from front case fans." },
  { id: "gpu-big", slot: "gpu", name: "Titan 90 graphics card", tag: "290 mm · 450 W · needs PCIe power", draw: 450, len: 2.9,
    blurb: "A very powerful, very hungry and very long graphics card. Check the power supply and the case." },

  { id: "psu-450", slot: "psu", name: "Budget 450 W power supply", tag: "450 W · manual voltage switch", watts: 450, manualSwitch: true,
    blurb: "A cheap unit with a red switch that must match your wall voltage. Get it wrong and it fails with a bang." },
  { id: "psu-550", slot: "psu", name: "550 W Bronze power supply", tag: "550 W · automatic voltage", watts: 550, blurb: PSU },
  { id: "psu-750", slot: "psu", name: "750 W Gold power supply", tag: "750 W · automatic voltage", watts: 750, blurb: PSU },
  { id: "psu-1000", slot: "psu", name: "1000 W Platinum power supply", tag: "1000 W · automatic voltage", watts: 1000, blurb: PSU },

  { id: "fans", slot: "fans", name: "Front intake fans", tag: "2 × 120 mm · optional",
    blurb: "Pull cool room air in through the front. Hot graphics cards overheat in a case with no intake fans." },
  { id: "wifi", slot: "wifi", name: "Wi-Fi card", tag: "Plugs into a spare slot · optional",
    blurb: "Adds wireless networking and Bluetooth. Its two antennas stick out of the back of the case." },

  { id: "c24", slot: "c24", name: "24-pin motherboard power", tag: "Power supply → motherboard",
    blurb: "The big cable that powers the motherboard. Without it nothing turns on." },
  { id: "ccpu", slot: "ccpu", name: "8-pin CPU power", tag: "Power supply → top of motherboard",
    blurb: "A separate cable just for the CPU. People forget it often, and the PC then spins its fans but never starts." },
  { id: "cpcie", slot: "cpcie", name: "PCIe graphics power", tag: "Power supply → graphics card",
    blurb: "Extra power for the graphics card. Without it a big card stays dark." },
  { id: "cfp", slot: "cfp", name: "Front-panel connector", tag: "Case power button → motherboard",
    blurb: "Thin wires from the case's power button to the motherboard. Without them the button does nothing." },
  { id: "disp-gpu", slot: "display", name: "Monitor into graphics card", tag: "Video cable → graphics card port",
    blurb: "When a graphics card is installed, the monitor should plug into the card, not the motherboard." },
  { id: "disp-mobo", slot: "display", name: "Monitor into motherboard", tag: "Video cable → motherboard port",
    blurb: "The motherboard's video port only works if the CPU has built-in graphics." },
];

export const partById = (id?: string | null) => PARTS.find((p) => p.id === id);

export const GROUPS: { title: string; slots: Slot[] }[] = [
  { title: "Case", slots: ["case"] },
  { title: "Standoffs", slots: ["standoffs"] },
  { title: "Motherboard", slots: ["mobo"] },
  { title: "Processor", slots: ["cpu"] },
  { title: "Thermal paste", slots: ["paste"] },
  { title: "Cooler", slots: ["cooler"] },
  { title: "Memory", slots: ["ram"] },
  { title: "Storage", slots: ["ssd", "hdd"] },
  { title: "Graphics card", slots: ["gpu"] },
  { title: "Power supply", slots: ["psu"] },
  { title: "Extras", slots: ["fans", "wifi"] },
  { title: "Cables", slots: ["c24", "ccpu", "cpcie", "cfp"] },
  { title: "Monitor", slots: ["display"] },
];

/** Slots a working PC does not strictly need. */
export const OPTIONAL: Slot[] = ["hdd", "fans", "wifi"];
/** Slots counted by the progress bar: everything you add to the (always present) case, minus the optional ones. */
export const COUNTED = GROUPS.flatMap((g) => g.slots).filter((s) => s !== "case" && !OPTIONAL.includes(s));

/** Slots that have to come out when the key slot is removed. */
const DEPENDENTS: Partial<Record<Slot, Slot[]>> = {
  mobo: ["cpu", "ram", "ssd", "hdd", "gpu", "wifi", "c24", "ccpu", "cfp", "display"],
  cpu: ["paste", "cooler"],
  gpu: ["cpcie"],
  psu: ["c24", "ccpu", "cpcie", "hdd"],
};

export function removeSlot(installed: Installed, slot: Slot): Installed {
  const next = { ...installed };
  const drop = (s: Slot) => { delete next[s]; DEPENDENTS[s]?.forEach(drop); };
  drop(slot);
  if (!next.gpu && next.display === "disp-gpu") delete next.display;
  return next;
}

const mm = (len = 0) => Math.round(len * 100);

export function canInstall(part: Part, ins: Installed): { ok: true } | { ok: false; reason: string } {
  const no = (reason: string) => ({ ok: false as const, reason });
  const mobo = partById(ins.mobo), pcCase = partById(ins.case);
  const needMobo = () => (mobo ? null : no("Install a motherboard first. This part plugs into it."));
  switch (part.slot) {
    case "case": {
      const gpu = partById(ins.gpu);
      if (gpu && (gpu.len ?? 0) > (part.maxGpu ?? 9)) return no(`The ${gpu.name} is ${mm(gpu.len)} mm long and this case only has room for ${mm(part.maxGpu)} mm. Remove the card first.`);
      const cooler = partById(ins.cooler);
      if ((cooler?.tall || cooler?.aio) && !part.tallOk) return no(`The ${cooler.name.toLowerCase()} does not fit this case. Remove it first.`);
      if (ins.fans && part.caseKind === "full") return no("The full tower already has front fans. Remove the extra ones first.");
      return { ok: true };
    }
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
      if (!ins.cpu) return no("The cooler sits on the CPU. Install a CPU first.");
      if (part.tall && !pcCase?.tallOk) return no("Too tall. The side panel of the compact case would not close over this cooler.");
      if (part.aio && !pcCase?.tallOk) return no("No room. The compact case has nowhere to mount the radiator.");
      return { ok: true };
    case "ram":
      if (!mobo) return needMobo()!;
      if (part.ramType !== mobo.ramType)
        return no(`Doesn't fit. This is ${part.ramType} but the board takes ${mobo.ramType}. The notch is in a different place.`);
      return { ok: true };
    case "gpu":
      if (!mobo) return needMobo()!;
      if ((part.len ?? 0) > (pcCase?.maxGpu ?? 9)) return no(`Too long. This card is ${mm(part.len)} mm and the ${pcCase?.name.toLowerCase()} only has room for ${mm(pcCase?.maxGpu)} mm.`);
      return { ok: true };
    case "fans":
      return pcCase?.caseKind === "full" ? no("The full tower already comes with three front fans.") : { ok: true };
    case "ssd":
    case "wifi":
    case "cfp":
      return needMobo() ?? { ok: true };
    case "hdd":
      if (!ins.psu) return no("A hard drive needs power. Install a power supply first.");
      return needMobo() ?? { ok: true };
    case "c24":
    case "ccpu":
      if (!ins.psu) return no("This cable comes from the power supply. Install one first.");
      return needMobo() ?? { ok: true };
    case "cpcie": {
      if (!ins.psu) return no("This cable comes from the power supply. Install one first.");
      const gpu = partById(ins.gpu);
      if (!gpu) return no("There is no graphics card to plug this into yet.");
      return gpu.needsPower === false ? no("This small card has no power socket. It takes all its power from the slot.") : { ok: true };
    }
    case "display":
      if (part.id === "disp-gpu") return ins.gpu ? { ok: true } : no("There is no graphics card to plug the monitor into.");
      return needMobo() ?? { ok: true };
    default:
      return { ok: true };
  }
}
