import { Installed, partById, Slot } from "./parts";

export type Kind =
  | "dead" | "explode" | "short" | "fans" | "beep" | "nodisplay"
  | "cook" | "overheat" | "shutdown" | "noboot" | "success";

export interface Outcome {
  id: string;
  kind: Kind;
  title: string;
  what: string;
  why: string;
  fix: string;
  screen: string[] | null;
  /** Where the heat shows. Defaults to the CPU. */
  hotspot?: "gpu";
}

export const WALL_VOLTAGE = 230;

const O = (id: string, kind: Kind, title: string, what: string, why: string, fix: string, screen: string[] | null = null): Outcome =>
  ({ id, kind, title, what, why, fix, screen });

/** Every ending the simulator can produce, in the order they are checked. */
export const ENDINGS: { id: string; label: string }[] = [
  { id: "no-psu", label: "No power supply" },
  { id: "explode", label: "Wrong voltage" },
  { id: "no-mobo", label: "No motherboard" },
  { id: "short", label: "Short circuit" },
  { id: "no-24pin", label: "Board has no power" },
  { id: "no-frontpanel", label: "Dead power button" },
  { id: "no-cpu", label: "No processor" },
  { id: "no-cpu-power", label: "CPU has no power" },
  { id: "no-ram", label: "No memory" },
  { id: "no-cooler", label: "No cooler" },
  { id: "no-monitor", label: "Monitor unplugged" },
  { id: "no-graphics", label: "Nothing to draw with" },
  { id: "gpu-unpowered", label: "Graphics card unpowered" },
  { id: "wrong-port", label: "Wrong video port" },
  { id: "fan-unplugged", label: "CPU fan unplugged" },
  { id: "underpowered", label: "Power supply too weak" },
  { id: "weak-cooler", label: "Cooler too small" },
  { id: "no-airflow", label: "No fresh air" },
  { id: "no-paste", label: "No thermal paste" },
  { id: "no-boot", label: "No boot drive" },
  { id: "drive-unplugged", label: "Drive not connected" },
  { id: "success", label: "First boot" },
];

export function evaluate(ins: Installed, psuSwitch: number): Outcome {
  const psu = partById(ins.psu), cpu = partById(ins.cpu), gpu = partById(ins.gpu);

  if (!psu) return O("no-psu", "dead", "Nothing happens",
    "You press the button. Silence.", "There is no power supply, so no part is getting electricity.",
    "Install a power supply and connect its cables.");
  if (psu.manualSwitch && psuSwitch !== WALL_VOLTAGE) return O("explode", "explode", "The power supply exploded",
    "A bang, a flash, and parts all over the floor.",
    `The red switch on the power supply was set to ${psuSwitch} V, but the wall gives ${WALL_VOLTAGE} V. The supply took double the voltage it expected and its capacitors burst.`,
    `Set the voltage switch to ${WALL_VOLTAGE} V before plugging in, or use a power supply with automatic voltage.`);
  if (!ins.mobo) return O("no-mobo", "dead", "Nothing happens",
    "The power supply is ready, but nothing turns on.", "There is no motherboard, so there is nothing to start.",
    "Install a motherboard.");
  if (!ins.standoffs) return O("short", "short", "Short circuit",
    "Sparks jump from behind the motherboard and you smell burning.",
    "The motherboard is resting directly on the metal case. The solder points on its back touched the metal and shorted out.",
    "Remove the motherboard, fit the standoffs, then put the board back on top of them.");
  if (!ins.c24) return O("no-24pin", "dead", "Nothing happens",
    "No lights, no fans.", "The motherboard has no power. The 24-pin cable from the power supply is missing.",
    "Connect the 24-pin motherboard power cable.");
  if (!ins.cfp) return O("no-frontpanel", "dead", "The power button does nothing",
    "You press the case's power button over and over. Nothing.",
    "The power button is not wired to the motherboard, so the board never gets the signal to start.",
    "Connect the front-panel connector.");
  if (!cpu) return O("no-cpu", "fans", "Fans spin, but no start-up",
    "Fans turn and lights come on, but the screen stays black.", "There is no processor, so nothing can run.",
    "Install a CPU that matches the motherboard's socket.");
  if (!ins.ccpu) return O("no-cpu-power", "fans", "Fans spin, but no start-up",
    "Fans turn and lights come on, but the screen stays black.",
    "The CPU has no power. It needs its own 8-pin cable, separate from the 24-pin one.",
    "Connect the 8-pin CPU power cable near the top of the motherboard.");
  if (!ins.ram) return O("no-ram", "beep", "Beep… beep… beep…",
    "The PC beeps three times and shows nothing.",
    "There is no memory installed. The motherboard beeps to tell you what is wrong, because it cannot show a picture yet.",
    "Install a memory kit that matches the motherboard (DDR4 or DDR5).");
  if (!ins.cooler) return O("no-cooler", "cook", "Emergency shutdown",
    "The PC turns on for about two seconds, then cuts out.",
    "There is no cooler on the CPU. It hit its temperature limit almost at once and shut itself down to survive.",
    "Apply thermal paste and install the cooler.");

  if (!ins.display) return O("no-monitor", "nodisplay", "It runs, but the screen is black",
    "One short beep, fans spinning, but no picture.", "The monitor is not plugged into anything.",
    "Connect the monitor cable.");
  const gpuPowered = !!gpu && (!!ins.cpcie || gpu.needsPower === false);
  if (ins.display === "disp-mobo" && !cpu.igpu) return O(gpu ? "wrong-port" : "no-graphics", "nodisplay", "It runs, but the screen is black",
    "The PC sounds fine, but the monitor says \"No signal\".",
    gpu
      ? "The monitor is plugged into the motherboard, but this CPU has no built-in graphics. The picture comes out of the graphics card."
      : "This CPU has no built-in graphics and there is no graphics card, so nothing can draw a picture.",
    gpu ? "Move the monitor cable to the graphics card." : "Install a graphics card and plug the monitor into it.",
    ["No signal"]);
  if (ins.display === "disp-gpu" && !gpuPowered) return O("gpu-unpowered", "nodisplay", "It runs, but the screen is black",
    "The PC sounds fine, but the graphics card's fans never move and the monitor says \"No signal\".",
    "The graphics card has no power cable. The slot alone cannot give it enough power.",
    "Connect the PCIe power cable from the power supply to the graphics card.",
    ["No signal"]);

  if (!ins.cfan) return O("fan-unplugged", "noboot", "CPU fan error",
    "The PC starts, but the fan on the cooler never moves. The screen stops on a warning.",
    "The cooler's fan lead is not plugged into the CPU_FAN header. The motherboard saw no fan spinning there and refused to carry on, to protect the CPU.",
    "Plug the cooler's fan lead into the CPU_FAN header next to the CPU socket.",
    ["Build & Break BIOS", "CPU fan speed: 0 RPM", "CPU fan error!", "Press F1 to run setup."]);

  const usesGpu = ins.display === "disp-gpu";
  const need = (cpu.tdp ?? 0) + (gpuPowered ? gpu?.draw ?? 0 : 0) + 75;
  if (need > (psu.watts ?? 0)) return O("underpowered", "shutdown", "Shuts off under load",
    "It starts, reaches the desktop, then switches off the moment the graphics card works hard.",
    `These parts need about ${need} W but the power supply can only give ${psu.watts} W. Its protection circuit cut the power.`,
    "Use a stronger power supply or a less hungry graphics card.",
    ["Starting up…", "Loading desktop…"]);
  const cooler = partById(ins.cooler);
  if ((cooler?.cools ?? 0) < (cpu.tdp ?? 0)) return O("weak-cooler", "overheat", "Overheats under load",
    "It starts and idles fine, then overheats as soon as the processor works hard.",
    `The ${cpu.name} gives off up to ${cpu.tdp} W of heat, but this cooler can only remove about ${cooler?.cools} W.`,
    "Fit a bigger cooler, or use a processor that runs cooler.",
    ["Starting up…", "CPU temperature: 68 °C", "CPU temperature: 99 °C", "CPU over temperature! Shutting down."]);
  if (gpuPowered && usesGpu && (gpu?.draw ?? 0) >= 300 && !ins.fans && partById(ins.case)?.caseKind !== "full") return {
    ...O("no-airflow", "overheat", "Graphics card overheats",
      "It boots and runs, but in a game the graphics card gets hotter and hotter until the PC shuts down.",
      `The ${gpu?.name} gives off ${gpu?.draw} W of heat and this case has no fans pulling cool air in. The card is breathing its own hot air.`,
      "Add front intake fans, or use a case that comes with them.",
      ["Starting up…", "GPU temperature: 74 °C", "GPU temperature: 104 °C", "GPU over temperature! Shutting down."]),
    hotspot: "gpu" };
  if (!ins.paste) return O("no-paste", "overheat", "Overheats and shuts down",
    "It starts normally, then gets hotter and hotter until it switches off.",
    "There is no thermal paste between the CPU and the cooler. Tiny air gaps trap the heat in the CPU.",
    "Remove the cooler, add a pea-sized dot of thermal paste, and refit the cooler.",
    ["Starting up…", "CPU temperature: 71 °C", "CPU temperature: 96 °C", "CPU over temperature! Shutting down."]);
  const ram = partById(ins.ram), bay = partById(ins.hdd);
  const bayWorks = !!bay && !!ins.csata && !!ins.csatap;
  const memLine = `Memory OK · ${ram?.gb ?? 16} GB`;
  if (!ins.ssd && bay && !bayWorks) return O("drive-unplugged", "noboot", "No boot device",
    "The hardware works. The screen shows a start-up message, then stops.",
    !ins.csatap
      ? `The ${bay.name} has no power cable${ins.csata ? "" : " and no data cable"}. It never switched on, so the PC cannot find it.`
      : `The ${bay.name} has power but no data cable. It is running, but the motherboard cannot talk to it.`,
    "A drive in the bay needs two cables: SATA data to the motherboard and SATA power from the power supply.",
    [memLine, "Checking drives…", "SATA ports: nothing connected", "No boot device found."]);
  if (!ins.ssd && !bay) return O("no-boot", "noboot", "No boot device",
    "The hardware works. The screen shows a start-up message, then stops.",
    "There is no drive, so there is no operating system to load.",
    "Install the M.2 SSD, or a drive in the bay with both of its cables.",
    [memLine, "Checking drives…", "No boot device found.", "Insert boot media and press any key."]);

  const front = ins.cusb && ins.caudio ? "USB and audio ready" : ins.cusb ? "USB ready, audio not connected" : ins.caudio ? "audio ready, USB not connected" : "not connected";
  return O("success", "success", "It boots!",
    "One short beep, fans spinning, and a picture on the screen.",
    "Every part is compatible, powered, cooled and connected.",
    "Now try breaking it on purpose. Every failure teaches you a real fault.",
    ["Build & Break BIOS", `${cpu.name} · ${ram?.gb ?? 16} GB ${ram?.ramType}`, `Video: ${usesGpu ? gpu?.name : "built-in graphics"}`,
      `Boot drive: ${ins.ssd ? "1 TB NVMe SSD" : bay?.name}`, `Network: ${ins.wifi === "wifi" ? "Wi-Fi card" : "wired port"}`, `Front ports: ${front}`, "Starting operating system… ✓"]);
}

/** The next sensible step, used by the Hint button. `slot` is where that step happens. */
export function nextHint(ins: Installed, psuSwitch: number): { msg: string; slot?: Slot } {
  const mobo = partById(ins.mobo), cpu = partById(ins.cpu);
  const steps: [boolean, string, Slot][] = [
    [!ins.standoffs && !ins.mobo, "Fit the standoffs. They go in the case before the motherboard.", "standoffs"],
    [!ins.mobo, "Install a motherboard. Its socket and memory type decide which CPU and memory you can use.", "mobo"],
    [!ins.cpu, `Install a CPU marked ${mobo?.socket}, the same as the motherboard's socket.`, "cpu"],
    [!ins.paste && !ins.cooler, "Put thermal paste on the CPU.", "paste"],
    [!ins.cooler, "Fit the cooler on the CPU.", "cooler"],
    [!ins.cfan, "Plug the cooler's fan lead into the CPU_FAN header.", "cfan"],
    [!ins.ram, `Install ${mobo?.ramType} memory, the type this motherboard takes.`, "ram"],
    [!ins.ssd && !ins.hdd, "Install a drive. The M.2 SSD is the simplest: it needs no cables.", "ssd"],
    [!!cpu && !cpu.igpu && !ins.gpu, "This CPU has no built-in graphics. Install a graphics card.", "gpu"],
    [!ins.psu, "Install a power supply.", "psu"],
    [!ins.c24, "Connect the 24-pin motherboard power cable.", "c24"],
    [!ins.ccpu, "Connect the 8-pin CPU power cable.", "ccpu"],
    [!!ins.gpu && !ins.cpcie && partById(ins.gpu)?.needsPower !== false, "The graphics card needs its PCIe power cable.", "cpcie"],
    [!!ins.hdd && !ins.csatap, "The drive in the bay needs a SATA power cable from the power supply.", "csatap"],
    [!!ins.hdd && !ins.csata, "The drive in the bay needs a SATA data cable to the motherboard.", "csata"],
    [!ins.cfp, "Connect the front-panel connector so the power button works.", "cfp"],
    [!ins.display, "Plug in the monitor.", "display"],
    [!!partById(ins.psu)?.manualSwitch && psuSwitch !== WALL_VOLTAGE, "Check the voltage switch on the power supply.", "psu"],
  ];
  const step = steps.find(([cond]) => cond);
  return step ? { msg: step[1], slot: step[2] } : { msg: "Looks complete. Press the power button." };
}
