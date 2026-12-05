import { ZONES } from "./board";
import { COMPONENTS } from "./components";
import { PORTS } from "./guide";
import { Installed, partById, Slot } from "./parts";
import { Connector, connectorById } from "./pins";

/**
 * Everything you can point at in the Build Lab's 3D view: each part, and each empty socket or
 * bay a part goes into. Clicking one opens a short card built here from the guides.
 */
export interface SpotInfo {
  slot: Slot;
  title: string;
  /** True when a part is fitted there; false when it is an empty socket or bay. */
  filled: boolean;
  what: string;
  /** What goes into it (empty) or what connects to it (filled). */
  takes: string;
  careful?: string;
  pins?: Connector;
  /** The matching area in the motherboard tour. */
  zone?: string;
}

/** Which guide entries explain each slot: a Components page, a motherboard area and a plug. */
const LINKS: Partial<Record<Slot, { comp?: string; zone?: string; pins?: string }>> = {
  standoffs: { comp: "standoffs", zone: "holes" },
  mobo: { comp: "mobo" },
  cpu: { comp: "cpu", zone: "socket", pins: "socket" },
  paste: { comp: "paste" },
  cooler: { comp: "cooler", pins: "fan4" },
  ram: { comp: "ram", zone: "ram", pins: "ram" },
  ssd: { comp: "ssd", zone: "m2a", pins: "m2" },
  gpu: { comp: "gpu", zone: "pcie16" },
  wifi: { comp: "cards", zone: "pcie1" },
  hdd: { comp: "sata", pins: "sataPower" },
  psu: { comp: "psu", pins: "atx24" },
  fans: { comp: "fans", pins: "fan4" },
  topfans: { comp: "fans", pins: "fan4" },
  ioshield: { comp: "ioshield", zone: "rear" },
  c24: { zone: "atx24", pins: "atx24" },
  ccpu: { zone: "eps", pins: "eps8" },
  cpcie: { pins: "pcie8" },
  csatap: { pins: "sataPower" },
  cfan: { zone: "cpufan", pins: "fan4" },
  csata: { zone: "sata", pins: "sataData" },
  cfp: { zone: "fpanel", pins: "fpanel" },
  cusb: { zone: "usb3", pins: "usb3" },
  caudio: { zone: "hdaudio", pins: "audio" },
};

/** Empty places that are part of the case, not the motherboard. */
const BAYS: Partial<Record<Slot, { name: string; what: string; takes: string; careful?: string }>> = {
  mobo: { name: "Motherboard tray", what: "The flat metal wall of the case that the motherboard is fixed to.",
    takes: "Brass standoffs first, then the motherboard on top of them.", careful: "Never screw the board straight onto the metal. Without standoffs it short-circuits." },
  psu: { name: "Power supply bay", what: "The space at the bottom of the case, under a cover, where the power supply sits.",
    takes: "The power supply, with its fan facing the vent in the case floor.", careful: "Four screws hold it from the back of the case. Its switch and wall socket must face outwards." },
  hdd: { name: "Drive bay", what: "A shelf near the front of the case for big storage drives.",
    takes: "A hard drive or a 2.5-inch SSD. It then needs two cables: SATA data and SATA power." },
  fans: { name: "Front fan mounts", what: "Holes behind the front panel where fans pull cool air into the case.",
    takes: "Two or three case fans, blowing inwards.", careful: "The side of a fan with the frame arms and sticker is where the air comes out." },
  topfans: { name: "Top fan mounts", what: "Slots under the roof of the case. Hot air rises, so fans here push it out.",
    takes: "Case fans blowing upwards, or the radiator of a liquid cooler." },
  ioshield: { name: "I/O shield opening", what: "A rectangle-shaped hole at the back of the case for the motherboard's sockets.",
    takes: "The metal I/O shield that came with the motherboard. It clicks in from the inside.", careful: "It goes in before the motherboard. People forget it all the time." },
  cpcie: { name: "Graphics card power socket", what: "The power socket on the graphics card itself. The slot alone cannot give a big card enough power.",
    takes: "The PCIe power cable from the power supply." },
  csatap: { name: "Drive power socket", what: "The wider of the two L-shaped sockets on the back of the drive.",
    takes: "A SATA power cable from the power supply." },
};

export function spotInfo(slot: Slot, ins: Installed): SpotInfo {
  const link = LINKS[slot] ?? {};
  const part = partById(ins[slot]);
  const board = partById(ins.mobo);
  const zone = ZONES.find((z) => z.id === link.zone);
  const comp = COMPONENTS.find((c) => c.id === link.comp);
  const port = PORTS.find((p) => p.slot === slot);
  const bay = BAYS[slot];
  const pins = link.pins ? connectorById(link.pins) : undefined;
  const base = { slot, pins, zone: zone?.id };

  if (part) return {
    ...base, title: part.name, filled: true, what: part.blurb,
    // A part's own guide page says what connects to it. Cables have no page, so they say where they plug in.
    takes: comp?.plugs ?? (zone ? `It plugs into: ${zone.name}. ${zone.spot}` : bay?.what ?? ""),
    careful: comp?.careful ?? zone?.careful,
  };
  return {
    ...base, filled: false,
    title: port && board ? port.name(board) : bay?.name ?? zone?.name ?? "Empty spot",
    what: zone?.what ?? bay?.what ?? "",
    takes: port?.takes ?? bay?.takes ?? zone?.plugs ?? "",
    careful: zone?.careful ?? bay?.careful,
  };
}
