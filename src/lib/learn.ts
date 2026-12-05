export interface Topic {
  id: string;
  model: string;
  name: string;
  what: string;
  spot: string;
  mistake: string;
  quiz: { q: string; options: string[]; answer: number };
}

export const TOPICS: Topic[] = [
  { id: "mobo", model: "mobo", name: "Motherboard",
    what: "The main circuit board. Every part plugs into it, and it carries power and data between them.",
    spot: "The largest board in the case. Look for the square CPU socket, the long memory slots beside it and the wide graphics-card slot below.",
    mistake: "Buying a CPU or memory that doesn't match the board. The socket type and the memory type (DDR4 or DDR5) must be the same.",
    quiz: { q: "What decides which CPUs fit a motherboard?", options: ["The size of the case", "The socket type", "The power supply wattage"], answer: 1 } },
  { id: "cpu", model: "cpu", name: "Processor (CPU)",
    what: "The brain. It runs every instruction of every program.",
    spot: "A small square chip with a metal lid, sitting in the socket near the top of the motherboard, usually hidden under the cooler.",
    mistake: "Forcing it into the socket. It only fits one way, marked by a small triangle in one corner, and drops in with no pressure.",
    quiz: { q: "A CPU without built-in graphics needs what to show a picture?", options: ["More memory", "A graphics card", "A bigger cooler"], answer: 1 } },
  { id: "cooler", model: "cooler", name: "Cooler and thermal paste",
    what: "The cooler carries heat away from the CPU. Thermal paste fills the tiny gaps between the two metal surfaces so the heat can cross.",
    spot: "A block of metal fins with a fan, mounted right on top of the CPU.",
    mistake: "Forgetting the paste, or leaving the plastic sticker on the cooler's base. Either one makes the CPU overheat.",
    quiz: { q: "How much thermal paste does a CPU need?", options: ["A pea-sized dot", "A thick layer over the whole board", "None, it is optional"], answer: 0 } },
  { id: "ram", model: "ram", name: "Memory (RAM)",
    what: "Fast short-term memory for whatever the PC is doing right now. It empties when the power goes off.",
    spot: "Long thin sticks standing upright in slots beside the CPU.",
    mistake: "Not pushing hard enough. A stick is seated only when the clips at the ends snap shut by themselves.",
    quiz: { q: "Can DDR4 memory go into a DDR5 slot?", options: ["Yes, with a firm push", "Yes, but it runs slower", "No, the notch is in a different place"], answer: 2 } },
  { id: "gpu", model: "gpu", name: "Graphics card (GPU)",
    what: "Draws everything you see on screen. Games and video work depend on it most.",
    spot: "The biggest card in the PC, with its own fans, plugged into the long slot under the CPU.",
    mistake: "Forgetting its power cable, or plugging the monitor into the motherboard instead of the card.",
    quiz: { q: "A graphics card is installed. Where does the monitor cable go?", options: ["Into the graphics card", "Into the motherboard", "Into the power supply"], answer: 0 } },
  { id: "ssd", model: "ssd", name: "Storage (SSD)",
    what: "Long-term storage. The operating system, programs and files stay here when the power is off.",
    spot: "An M.2 SSD is a stick about the size of a piece of chewing gum, lying flat on the motherboard and held by one small screw.",
    mistake: "Leaving it out or loose. The PC then turns on but reports that there is no boot device.",
    quiz: { q: "The PC turns on but says \"No boot device\". What is most likely missing?", options: ["The cooler", "The drive with the operating system", "The graphics card"], answer: 1 } },
  { id: "psu", model: "psu", name: "Power supply (PSU)",
    what: "Converts wall power into the low voltages the parts use. Its wattage must cover everything in the PC, with some room to spare.",
    spot: "A metal box with a fan, usually at the bottom rear of the case, where the wall cable plugs in.",
    mistake: "Buying one that is too weak, or leaving a manual voltage switch on the wrong setting.",
    quiz: { q: "Your wall outlet gives 230 V and the supply's switch says 115 V. What do you do?", options: ["Leave it, it adapts", "Set the switch to 230 V before plugging in", "Unplug the fan"], answer: 1 } },
  { id: "case", model: "case", name: "Case and standoffs",
    what: "The case holds and protects everything. Standoffs are small brass spacers that keep the motherboard off the metal.",
    spot: "Standoffs are the gold-coloured posts on the inside wall of the case, lined up with the holes in the motherboard.",
    mistake: "Screwing the motherboard straight to the case without standoffs. Its back touches metal and shorts out.",
    quiz: { q: "What do standoffs prevent?", options: ["Dust", "Fan noise", "A short circuit"], answer: 2 } },
  { id: "cables", model: "rig", name: "Power cables",
    what: "Four connections bring a PC to life: the 24-pin for the motherboard, the 8-pin for the CPU, PCIe power for the graphics card, and the thin front-panel wires for the power button.",
    spot: "The 24-pin is the widest plug, on the right edge of the board. The 8-pin CPU plug is at the top left corner.",
    mistake: "Forgetting the 8-pin CPU cable. The fans spin, so the PC looks alive, but it never starts.",
    quiz: { q: "Fans spin but the PC never starts. Which cable is the first to check?", options: ["The 8-pin CPU power", "The monitor cable", "The mouse cable"], answer: 0 } },
];
