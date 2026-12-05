import { Installed, PARTS, Part, partById, Slot } from "./parts";

/** What the Build Lab teaches about a part: where it sits, what it plugs into, and how to choose one that fits. */
export interface Guide { where: string; connects: string; match: string }

const mm = (len = 0) => Math.round(len * 100);
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0] ?? "");
const short = (p: Part) => p.name.replace(/ (processor|memory kit)$/, "");

export function guideFor(part: Part, ins: Installed): Guide {
  const mobo = partById(ins.mobo), cpu = partById(ins.cpu), gpu = partById(ins.gpu), pcCase = partById(ins.case);
  switch (part.slot) {
    case "case": return {
      where: "It is the outer shell, so it comes first. Every other part mounts inside it.",
      connects: "Its front panel has thin wires for the power button, plus a USB lead and an audio lead. All of them end on the bottom edge of the motherboard.",
      match: `Read two numbers on the case's spec sheet: the longest graphics card it takes (this one: ${mm(part.maxGpu)} mm) and the tallest cooler (${part.tallOk ? "tall coolers and radiators fit" : "low coolers only"}). Compare them with the parts you want.`,
    };
    case "standoffs": return {
      where: "Screwed into the motherboard tray, the flat metal wall inside the case, in the holes that line up with the board's screw holes.",
      connects: "Nothing electrical. The motherboard's screws pass through the board into these.",
      match: "Put one under every screw hole of your board and nowhere else. A standoff in the wrong place touches the back of the board and shorts it.",
    };
    case "mobo": {
      const cpus = PARTS.filter((p) => p.slot === "cpu" && p.socket === part.socket).map(short);
      return {
        where: "Flat against the tray, on top of the standoffs, with its metal block of ports facing the back of the case.",
        connects: "Everything. The 24-pin and 8-pin power cables, the CPU, memory, drives, cards, fans and the case's front-panel wires all plug into it.",
        match: `Read two labels on the box. Socket ${part.socket} decides the CPU: only ${list(cpus)} fit. Memory type ${part.ramType} decides the RAM: only ${part.ramType} kits fit. Graphics cards, drives and power supplies work with any board.`,
      };
    }
    case "cpu": return {
      where: "In the square socket near the top of the motherboard. Lift the lever, line up the small gold triangle on the chip's corner with the mark on the socket, lower it in and close the lever.",
      connects: "The socket only. Its power arrives through the board from the 8-pin CPU cable.",
      match: (mobo
        ? `Your board's socket is ${mobo.socket} and this chip is ${part.socket}, so it ${mobo.socket === part.socket ? "fits" : "does not fit"}. `
        : "The socket name on the CPU must be the same as the socket name on the motherboard, so choose the board first. ")
        + (part.igpu ? "It has built-in graphics, so a graphics card is optional." : "It has no built-in graphics, so you also need a graphics card."),
    };
    case "paste": return {
      where: "A pea-sized dot in the middle of the CPU's metal lid, just before the cooler goes on.",
      connects: "Nothing. The cooler's pressure spreads it into a thin film.",
      match: "Any brand works. Many coolers come with paste already on the base, so look before you add more.",
    };
    case "cooler": return {
      where: "Directly on top of the CPU, clamped or screwed to the mounting holes around the socket." + (part.aio ? " The radiator and its two fans hang under the roof of the case." : ""),
      connects: `Its ${part.aio ? "pump and fan lead" : "fan lead"} goes to the small header marked CPU_FAN, close to the socket.`,
      match: `Compare two numbers: the heat the CPU gives off${cpu ? ` (yours: ${cpu.tdp} W)` : ""} and the heat the cooler can remove (this one: ${part.cools} W). The cooler's number must be the higher one. Also check that its bracket lists your socket and that the case is deep enough for it.`,
    };
    case "ram": return {
      where: "In the long slots to the right of the CPU. With two sticks, use the 2nd and 4th slot counting from the CPU. Open the clips, line up the notch and press until the clips snap shut by themselves.",
      connects: "The slot only. No cables.",
      match: (mobo
        ? `Your board takes ${mobo.ramType} and this kit is ${part.ramType}, so it ${mobo.ramType === part.ramType ? "fits" : "does not fit"}. `
        : "The type printed on the stick must match the motherboard. ")
        + "DDR4 and DDR5 have the notch on the bottom edge in different places, so the wrong kind cannot go in.",
    };
    case "ssd": return {
      where: "Flat on the motherboard in the M.2 slot, between the CPU and the graphics card. Slide it in at an angle, press it down and fasten the one small screw at its end.",
      connects: "The M.2 slot gives it both data and power. No cables.",
      match: "Look for \"M.2 NVMe\" on both the drive and the board. The size is written as a number: 2280 means 22 mm wide and 80 mm long, the usual one.",
    };
    case "hdd": return {
      where: "In a drive bay at the bottom front of the case, away from the motherboard.",
      connects: "Two cables. The thin SATA data cable runs to a SATA port on the right edge of the motherboard. The wider SATA power plug comes from the power supply. Both plugs are L-shaped, so they go in one way only.",
      match: "Any SATA drive works with any board that has a free SATA port. 3.5 inch drives are the big spinning kind; 2.5 inch ones are small SSDs.",
    };
    case "gpu": return {
      where: "In the long slot under the CPU, called PCIe x16. Take out the metal covers at the back of the case, push the card in until the slot's clip clicks, then screw its bracket to the case.",
      connects: part.needsPower === false
        ? "The slot only. This small card takes all its power, up to 75 W, from the slot. The monitor plugs into the card's ports at the back."
        : "The slot for data, plus a PCIe power cable from the power supply into the socket on the card's top edge. The monitor plugs into the card's ports at the back.",
      match: `Every board has the long PCIe x16 slot, so any card fits any board. Check the length instead: this card is ${mm(part.len)} mm and your case takes ${mm(pcCase?.maxGpu)} mm. Then check that the power supply is strong enough for its ${part.draw} W.`,
    };
    case "psu": {
      const sum = cpu && gpu ? ` = ${(cpu.tdp ?? 0) + (gpu.draw ?? 0) + 75} W` : "";
      return {
        where: "At the bottom rear of the case, held by four screws through the back panel. The wall cable plugs into it from outside.",
        connects: "It feeds everything: 24-pin to the motherboard, 8-pin to the CPU, PCIe to the graphics card and SATA power to drives in the bay.",
        match: `Add up the watts: CPU${cpu ? ` ${cpu.tdp} W` : ""} + graphics card${gpu ? ` ${gpu.draw} W` : ""} + about 75 W for everything else${sum}. The number on the supply (this one: ${part.watts} W) must be higher.`,
      };
    }
    case "topfans": return {
      where: "Under the roof of the case, blowing upward and out.",
      connects: "A thin lead from each fan to a header marked SYS_FAN or CHA_FAN on the motherboard. In this lab those are plugged in for you.",
      match: "Hot air rises, so the roof and the back are for fans blowing out, and the front is for fans blowing in. A radiator needs the same roof space, so check which one the case will hold.",
    };
    case "ioshield": return {
      where: "Pressed into the rectangular opening at the back of the case, from the inside, until all four edges click. It goes in before the motherboard.",
      connects: "Nothing. The motherboard's ports poke through its holes.",
      match: "Each motherboard comes with its own shield, cut for its own ports, so use the one from the same box. Some boards have it already attached.",
    };
    case "fans": return {
      where: "Behind the front panel of the case, blowing inward.",
      connects: "Each fan has a thin lead for a header marked SYS_FAN or CHA_FAN on the motherboard. In this lab those are plugged in for you.",
      match: "Fan size is given in millimetres, usually 120 or 140. The case lists which sizes fit where.",
    };
    case "wifi": return part.id === "sound" ? {
      where: "In a short spare slot, called PCIe x1, below the graphics card. Its bracket screws to the back of the case.",
      connects: "The slot only. Headphones and speakers then plug into the card instead of the motherboard.",
      match: "Any board with a free PCIe slot takes it. It uses the same slot as the Wi-Fi card here, so choose one.",
    } : {
      where: "In a short spare slot, called PCIe x1, below the graphics card. Its bracket screws to the back of the case and the two antennas screw on from outside.",
      connects: "The slot only.",
      match: "Any board with a free PCIe slot takes it. Some boards have Wi-Fi built in, and then you do not need a card.",
    };
    case "c24": return {
      where: "The widest plug in the PC. Its socket is on the right-hand edge of the motherboard, next to the memory.",
      connects: "From the power supply to the motherboard's 24-pin ATX socket. The clip on the plug lines up with the tab on the socket. Push until it clicks.",
      match: "It is the same on every board and every power supply. Some plugs split into 20 + 4 pins: keep both pieces together.",
    };
    case "ccpu": return {
      where: "Top-left corner of the motherboard, above the CPU, usually marked CPU_PWR or EPS.",
      connects: "From the power supply to that 8-pin socket. It runs up behind the board and over its top edge.",
      match: "Use the cable labelled CPU, which often splits 4 + 4. It looks like the graphics cable but is keyed differently. If a plug will not go in, it is the wrong one. Never force it.",
    };
    case "cpcie": return {
      where: "On the top edge of the graphics card, near its far end.",
      connects: "From the power supply to the 6-pin or 8-pin socket on the card.",
      match: "Use the cable labelled PCIe or VGA, which splits 6 + 2. Count the power sockets on the card and fill every one. Small cards with no socket do not need it.",
    };
    case "csatap": return {
      where: "On the drive itself: the wider of its two L-shaped sockets.",
      connects: "From the power supply to the drive. One cable usually has several plugs in a row, for several drives.",
      match: "Use the flat, wide plug with 15 contacts. Do not confuse it with the older 4-pin Molex plug, which is fat and round-cornered.",
    };
    case "cfan": return {
      where: "A small 4-pin header marked CPU_FAN, on the top edge of the board close to the CPU socket.",
      connects: "From the cooler's fan, or the pump of a liquid cooler, to CPU_FAN. A ridge on the header lines up with a groove on the plug.",
      match: "Every fan plug fits every fan header, so read the label next to it. The board watches CPU_FAN: if nothing spins there, it stops at start-up to protect the CPU.",
    };
    case "csata": return {
      where: "The SATA ports sit on the right-hand edge of the motherboard, below the 24-pin socket.",
      connects: "From the small L-shaped socket on the drive to any SATA port on the board.",
      match: "All SATA data cables are the same. The lowest-numbered port is the usual choice for a boot drive.",
    };
    case "cfp": return {
      where: "A block of bare pins in the bottom-right corner of the motherboard, marked F_PANEL or JFP1.",
      connects: "From the case's power button, reset button and lights to those pins. Each tiny plug is labelled: PWR_SW, RESET_SW, PWR_LED, HDD_LED.",
      match: "The pin layout differs from board to board, so use the diagram printed next to the pins or in the board's manual. Switches work either way round. LEDs only light with + on the + pin.",
    };
    case "cusb": return {
      where: "A wide header on the bottom edge of the motherboard, marked USB3 or F_USB and often blue.",
      connects: "From the USB ports on the front of the case to that header.",
      match: "The plug has a notch and one blocked pin, so it goes in one way only. Push it in straight: its pins bend easily.",
    };
    case "caudio": return {
      where: "Bottom-left corner of the motherboard, marked HD_AUDIO or F_AUDIO.",
      connects: "From the headphone and microphone sockets on the front of the case to that header.",
      match: "It has one missing pin, so it fits one way. It looks like a USB 2 header, which has its missing pin in a different place: match the gap before you push.",
    };
    case "display": return part.id === "disp-gpu" ? {
      where: "On the back of the case, in the row of ports on the graphics card's bracket. They are lower down than the motherboard's ports.",
      connects: "From the monitor to a DisplayPort or HDMI port on the graphics card.",
      match: "If a graphics card is installed, always use its ports. The motherboard's video ports are usually switched off when a card is present.",
    } : {
      where: "On the back of the case, in the motherboard's block of ports near the top.",
      connects: "From the monitor to the HDMI or DisplayPort on the motherboard.",
      match: `These ports only work when the CPU has built-in graphics.${cpu ? ` The ${cpu.name.toLowerCase().replace(" processor", "")} ${cpu.igpu ? "has it" : "does not have it"}.` : ""}`,
    };
  }
}

/** A one-line verdict on whether a part physically fits what is already in the case. Null when there is nothing to compare yet. */
export function fitNote(part: Part, ins: Installed): { ok: boolean; text: string } | null {
  const mobo = partById(ins.mobo), pcCase = partById(ins.case);
  switch (part.slot) {
    case "mobo": {
      const cpu = partById(ins.cpu), ram = partById(ins.ram);
      if (!cpu && !ram) return null;
      const out = [cpu && cpu.socket !== part.socket && "CPU", ram && ram.ramType !== part.ramType && "memory"].filter(Boolean);
      return out.length ? { ok: false, text: `Your ${out.join(" and ")} will not fit it` } : { ok: true, text: "Takes the CPU and memory you have" };
    }
    case "cpu":
      return mobo ? (part.socket === mobo.socket ? { ok: true, text: `Fits your ${mobo.socket} board` } : { ok: false, text: `Your board is ${mobo.socket}` }) : null;
    case "ram":
      return mobo ? (part.ramType === mobo.ramType ? { ok: true, text: `Fits your ${mobo.ramType} board` } : { ok: false, text: `Your board takes ${mobo.ramType}` }) : null;
    case "gpu":
      return (part.len ?? 0) > (pcCase?.maxGpu ?? 9) ? { ok: false, text: `Too long for this case (${mm(pcCase?.maxGpu)} mm)` } : null;
    case "cooler":
      return ((part.tall || part.aio) && !pcCase?.tallOk) || (part.rad === 3 && pcCase?.caseKind !== "full") ? { ok: false, text: "Does not fit this case" } : null;
    default:
      return null;
  }
}

/** The sockets and headers on a motherboard, in reading order from the top. Each one is where `slot` plugs in. */
export const PORTS: { slot: Slot; name: (board: Part) => string; takes: string }[] = [
  { slot: "ccpu", name: () => "CPU power, 8-pin", takes: "8-pin CPU cable from the power supply" },
  { slot: "cfan", name: () => "CPU_FAN header", takes: "The cooler's fan lead" },
  { slot: "cpu", name: (b) => `CPU socket, ${b.socket}`, takes: `A processor with the same socket name` },
  { slot: "ram", name: (b) => `Memory slots, ${b.ramType}`, takes: "Memory sticks of that type" },
  { slot: "c24", name: () => "ATX power, 24-pin", takes: "24-pin cable from the power supply" },
  { slot: "ssd", name: () => "M.2 slot", takes: "An NVMe SSD stick" },
  { slot: "gpu", name: () => "PCIe x16 slot", takes: "The graphics card" },
  { slot: "csata", name: () => "SATA ports", takes: "Data cables from drives in the bay" },
  { slot: "wifi", name: () => "PCIe x1 slot", takes: "Small cards such as Wi-Fi" },
  { slot: "caudio", name: () => "HD_AUDIO header", takes: "The case's headphone and mic sockets" },
  { slot: "cusb", name: () => "USB header", takes: "The case's front USB ports" },
  { slot: "cfp", name: () => "F_PANEL pins", takes: "The case's power button wires" },
];
