/** The dangers of working inside a computer, for you and for the parts, in plain words. */
export interface Danger {
  id: string;
  title: string;
  /** Who gets hurt: you, or the parts. */
  who: "you" | "parts";
  /** "stop" means never do it; "care" means it is fine if done the right way. */
  level: "stop" | "care";
  why: string;
  safe: string;
}

export const DANGERS: Danger[] = [
  { id: "wall", title: "Electricity from the wall", who: "you", level: "stop",
    why: "The wall socket gives about 230 volts (120 in some countries). That is strong enough to hurt or kill a person.",
    safe: "Switch off the power supply's switch, then pull the plug out of the wall before you open the case. Never work inside while it is plugged in." },
  { id: "psu", title: "Opening a power supply", who: "you", level: "stop",
    why: "Inside the power supply are big capacitors, which are like small batteries. They can hold a painful, dangerous charge for minutes or longer after unplugging.",
    safe: "Never open a power supply, even an old or broken one. If it fails, replace the whole thing." },
  { id: "monitor", title: "Opening a screen or an old monitor", who: "you", level: "stop",
    why: "Screens have high-voltage parts inside, and old tube (CRT) monitors can hold thousands of volts long after unplugging.",
    safe: "Leave screen repairs to experts. Only use the buttons and sockets on the outside." },
  { id: "battery", title: "Swollen or damaged batteries", who: "you", level: "stop",
    why: "Laptop and phone batteries hold a lot of energy. A swollen, punctured or bent battery can catch fire suddenly, and the fire is very hard to put out.",
    safe: "If a laptop's case is bulging or the trackpad lifts, stop using it and unplug it. Never press, poke or bend a battery. Take old batteries to a recycling point, not the bin." },
  { id: "coin", title: "Coin batteries and small screws", who: "you", level: "stop",
    why: "A swallowed coin battery (like the board's CMOS battery) can burn through the inside of a child's throat in a couple of hours.",
    safe: "Keep coin batteries, screws and other tiny parts in a closed tub, out of reach of little children and pets." },
  { id: "edges", title: "Sharp edges", who: "you", level: "care",
    why: "The metal inside cheap cases and the fins on coolers can be sharp enough to cut fingers.",
    safe: "Move slowly, feel your way, and wear thin gloves if the case is rough." },
  { id: "hot", title: "Hot parts", who: "you", level: "care",
    why: "Right after use, coolers, graphics cards and the VRM heatsinks can be hot enough to burn.",
    safe: "Wait ten minutes after switching off before touching anything inside." },
  { id: "heavy", title: "Heavy parts", who: "you", level: "care",
    why: "A full tower, a big power supply or a large graphics card is heavy and can fall on toes or off a table.",
    safe: "Build on a large, steady table. Lift the case with two hands from underneath." },
  { id: "static", title: "Static electricity", who: "parts", level: "care",
    why: "The little shock you feel when you touch a door handle is thousands of volts. You often cannot even feel a smaller one, but it can still kill a chip.",
    safe: "Touch the bare metal of the case before handling parts, or wear an anti-static wrist strap. Hold cards by their edges. Build on a hard floor, not carpet, and keep parts in their silver bags until you need them." },
  { id: "short", title: "Short circuits under the board", who: "parts", level: "care",
    why: "The back of the motherboard is full of metal dots. A standoff in the wrong place, or a screw dropped behind the board, joins them to the case.",
    safe: "Use standoffs only under the board's screw holes. If you drop a screw, find it before you power on. Shake the case gently and listen." },
  { id: "pins", title: "Bent pins", who: "parts", level: "care",
    why: "CPU socket pins and the USB 3 header pins are thin and bend easily. One bent pin can stop the whole computer from working.",
    safe: "Never touch the socket pins. Lower the processor straight down. Push header plugs straight on, and pull them off by the plug, never by the cable." },
  { id: "force", title: "Forcing a plug", who: "parts", level: "stop",
    why: "Every plug is shaped to go in one way only. If you force one in the wrong way or the wrong place, power can reach pins that are not made for it.",
    safe: "If it does not slide in easily, stop. Turn it round, or check you have the right plug and the right socket." },
  { id: "swap", title: "Mixing CPU and graphics-card power plugs", who: "parts", level: "stop",
    why: "The 8-pin CPU (EPS) plug and the 8-pin graphics (PCIe) plug look alike, but their 12-volt and ground wires are on opposite sides. Forcing one into the other joins 12 volts to ground.",
    safe: "Read the cable labels: CPU goes to the top-left of the board, PCIe goes to the graphics card." },
  { id: "modular", title: "Cables from a different power supply", who: "parts", level: "stop",
    why: "On modular power supplies the cables unplug at both ends. Each brand, and sometimes each model, wires the power-supply end differently. A cable from another one can send 12 volts to a part that expects 5 and destroy every drive on it.",
    safe: "Only use the cables that came in the box with your power supply. Keep them together, and throw out loose old cables." },
  { id: "rgb", title: "5V lights on a 12V header", who: "parts", level: "stop",
    why: "Addressable (ARGB) lights use 5 volts. A 12-volt RGB header gives more than twice that, and the lights burn out in a second.",
    safe: "Read the label next to the header. 3-pin plug: 5V ARGB header. 4-pin plug: 12V RGB header." },
  { id: "16pin", title: "A half-plugged graphics power cable", who: "parts", level: "stop",
    why: "The new 16-pin graphics plug carries a lot of power through small pins. If it is not pushed all the way in, the pins heat up and the plug can melt.",
    safe: "Push until there is no gap and the clip clicks. Do not bend the cable sharply right next to the plug." },
  { id: "nocooler", title: "Power on without a cooler", who: "parts", level: "care",
    why: "A processor without its cooler heats up in seconds. Modern ones switch off to save themselves, but it is still a bad idea.",
    safe: "Fit the cooler, with thermal paste, and plug its fan into CPU_FAN before the first start." },
  { id: "film", title: "Plastic film left on the cooler", who: "parts", level: "care",
    why: "New coolers have a plastic sticker on the bottom. Left on, it stops the heat getting from the processor to the cooler.",
    safe: "Peel the film off the cooler's base, and off M.2 thermal pads, before you fit them." },
  { id: "air", title: "Blowing dust out", who: "parts", level: "care",
    why: "Compressed air can spin a fan far faster than it is made for. A spinning fan makes its own electricity, which can push back into the board.",
    safe: "Hold each fan still with a finger while you blow. Never use a household vacuum cleaner inside: it makes static." },
  { id: "liquid", title: "Drinks and water", who: "parts", level: "care",
    why: "Water carries electricity to places it should not go. A spill on a running computer can short it out.",
    safe: "Keep drinks off the building table. If something spills, unplug at once and let it dry fully for days before trying again." },
  { id: "voltage", title: "The wrong voltage switch", who: "parts", level: "stop",
    why: "Some older power supplies have a red 115/230 switch. Set to 115 in a 230-volt country, the power supply gets double the power it expects and can blow up.",
    safe: "Check the switch matches your country before the first start. Most new power supplies switch by themselves and have no such switch." },
  { id: "update", title: "Losing power during a BIOS update", who: "parts", level: "care",
    why: "A BIOS update rewrites the first program the board runs. If it is cut off halfway, the board may not start at all.",
    safe: "Only update when you need to, and never switch off or unplug while it says updating. Many boards have a 'Flashback' button that can fix a failed update." },
];

/** A safe building routine, in order. */
export const ROUTINE: string[] = [
  "Clear a big, hard table with good light. Put drinks somewhere else.",
  "Switch the power supply off and pull the plug from the wall.",
  "Touch bare metal on the case to let out any static.",
  "Keep screws in a small tub, and parts in their bags until you need them.",
  "Read the motherboard manual's map of the board before you start.",
  "Never force anything. If it does not fit, stop and check.",
  "Before the first start, look for loose screws and check every plug is fully in.",
  "Plug back in, switch on the power supply, and press the power button.",
];
