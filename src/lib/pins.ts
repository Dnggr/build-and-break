/**
 * The plugs and pins inside a PC, drawn pin by pin. Pin layouts follow the ATX, SATA, USB,
 * Intel front-panel and HD Audio specifications. Rows are listed top row first, as you look
 * at the socket on the board (or the face of the plug).
 */

/** What a pin carries; this sets its colour. */
export type Tone = "v12" | "v5" | "v33" | "gnd" | "neg" | "on" | "sb" | "good" | "sig" | "nc";

/** A pin: its short label and what it carries. `null` is a gap with no pin, which stops the plug going in the wrong way. */
export type Pin = [string, Tone] | null;

export type Diagram =
  | { kind: "grid"; rows: Pin[][]; small?: Pin[] }
  /** A card edge: gold fingers with notches. `notches` are fractions along the edge. */
  | { kind: "edge"; edges: { label: string; notches: number[] }[] }
  | { kind: "socket" };

export interface Connector {
  id: string;
  name: string;
  nick: string;
  where: string;
  what: string;
  rightWay: string;
  wrong: string;
  diagram: Diagram;
  /** Short pin labels explained in plain words. */
  legend?: [string, string][];
}

export const TONES: Record<Tone, { color: string; name: string }> = {
  v12: { color: "#f5c400", name: "12 volts (yellow wire)" },
  v5: { color: "#e5484d", name: "5 volts (red wire)" },
  v33: { color: "#f5891f", name: "3.3 volts (orange wire)" },
  gnd: { color: "#2b2d31", name: "Ground, the way back (black wire)" },
  neg: { color: "#3b82f6", name: "Minus 12 volts (blue wire)" },
  on: { color: "#22c55e", name: "Switch-on wire (green)" },
  sb: { color: "#a855f7", name: "Standby power, always on (purple)" },
  good: { color: "#9ca3af", name: "'Power is good' signal (grey)" },
  sig: { color: "#38bdf8", name: "Signal or data" },
  nc: { color: "transparent", name: "Not used" },
};

const p = (label: string, tone: Tone): Pin => [label, tone];
const many = (n: number, label: string, tone: Tone): Pin[] => Array.from({ length: n }, () => p(label, tone));

export const CONNECTORS: Connector[] = [
  { id: "atx24", name: "24-pin main power", nick: "The big meal",
    where: "On the right edge of the motherboard. The cable comes from the power supply.",
    what: "Feeds the whole board: 3.3, 5 and 12 volts, plus two special wires. The green one switches the power supply on when you press the power button. The purple one stays on even when the computer is off, so the board can listen for that button.",
    rightWay: "There is a clip on one side of the plug and a bump on the board's socket. Clip faces the bump. The square and rounded holes only match one way. Push until it clicks.",
    wrong: "Half-pushed-in plugs are the usual problem: the computer shuts off at random or the plug melts. It cannot go in backwards unless you force it.",
    diagram: { kind: "grid", rows: [
      [p("3.3V", "v33"), p("−12V", "neg"), p("GND", "gnd"), p("PS_ON", "on"), p("GND", "gnd"), p("GND", "gnd"), p("GND", "gnd"), p("NC", "nc"), p("5V", "v5"), p("5V", "v5"), p("5V", "v5"), p("GND", "gnd")],
      [p("3.3V", "v33"), p("3.3V", "v33"), p("GND", "gnd"), p("5V", "v5"), p("GND", "gnd"), p("5V", "v5"), p("GND", "gnd"), p("PWR_OK", "good"), p("5VSB", "sb"), p("12V", "v12"), p("12V", "v12"), p("3.3V", "v33")],
    ] },
    legend: [["PS_ON", "The 'wake up' wire. When the board joins it to ground, the power supply turns on."], ["5VSB", "Standby power. Always on while the plug is in the wall, so the power button works."], ["PWR_OK", "The power supply says 'my power is steady now, you can start'."], ["NC", "Not connected. An empty spot."]] },

  { id: "eps8", name: "8-pin CPU power (EPS)", nick: "The brain's lunch box",
    where: "Top-left corner of the motherboard, above the processor.",
    what: "Four 12-volt wires and four ground wires, just for the processor. The board's VRM turns this 12 volts into the tiny voltage the processor uses.",
    rightWay: "The cable says CPU on it. The clip lines up with the bump on the socket. Many cables split into 4+4: hook the two halves together first.",
    wrong: "A graphics-card (PCIe) 8-pin plug has its 12 volts on the other side. The plastic shapes are made different so it will not fit, but people force it. That joins 12 volts straight to ground: sparks and dead parts.",
    diagram: { kind: "grid", rows: [many(4, "12V", "v12"), many(4, "GND", "gnd")] },
    legend: [["12V", "Power going to the processor."], ["GND", "Ground: the way back for the electricity."]] },

  { id: "pcie8", name: "8-pin graphics card power (PCIe 6+2)", nick: "The artist's lunch box",
    where: "On the top or end of a graphics card. The cable comes from the power supply.",
    what: "Extra power for the graphics card, up to 150 watts per plug. The 6+2 kind splits so it also fits 6-pin cards.",
    rightWay: "The cable says PCIe or VGA. Click the extra 2 pins onto the 6 first, then push the whole plug in until it clicks.",
    wrong: "It looks a lot like the CPU plug. Never swap them: the 12-volt rows are on opposite sides. Also, use separate cables for each plug on hungry cards, not one cable split in two.",
    diagram: { kind: "grid", rows: [[p("12V", "v12"), p("12V", "v12"), p("12V", "v12"), p("SNS", "gnd")], [p("GND", "gnd"), p("SNS", "gnd"), p("GND", "gnd"), p("GND", "gnd")]] },
    legend: [["SNS", "Sense pins. They tell the card the plug is really in."]] },

  { id: "gpu16", name: "16-pin graphics power (12V-2x6)", nick: "The giant straw",
    where: "On big modern graphics cards, often near the top edge.",
    what: "One plug that can feed up to 600 watts: six 12-volt pins, six ground pins, and four tiny sense pins that tell the card how much power it may take.",
    rightWay: "Push it straight in, all the way, until there is no gap and the clip clicks. Do not bend the cable sharply right next to the plug.",
    wrong: "A plug that is not fully in can melt. Always check for a gap after building, and leave room for the cable to curve gently.",
    diagram: { kind: "grid", small: [p("S1", "sig"), p("S2", "sig"), p("S3", "sig"), p("S4", "sig")], rows: [many(6, "12V", "v12"), many(6, "GND", "gnd")] },
    legend: [["S1–S4", "Sense pins. They tell the card how many watts this cable can safely give."]] },

  { id: "sataPower", name: "SATA power", nick: "The drive's lunch box",
    where: "On the back of hard drives and 2.5-inch SSDs. The cable comes from the power supply.",
    what: "A flat L-shaped plug with 15 thin pins carrying 3.3, 5 and 12 volts. Hard drives use the 12 volts to spin.",
    rightWay: "The L shape only fits one way round. Line it up and push straight.",
    wrong: "The plastic snaps easily if you bend it sideways. Never use cheap moulded adapters from the older 4-pin Molex plug: they are known to catch fire.",
    diagram: { kind: "grid", rows: [[...many(3, "3.3V", "v33"), ...many(3, "GND", "gnd"), ...many(3, "5V", "v5"), ...many(3, "GND", "gnd"), ...many(3, "12V", "v12")]] } },

  { id: "sataData", name: "SATA data", nick: "The drive's telephone",
    where: "Between the SATA ports on the motherboard and the drive.",
    what: "A thin cable with 7 pins: two pairs that carry data, one each way, with ground pins around them to keep the signal clean.",
    rightWay: "An L-shaped key, like SATA power but smaller. Push until the metal clip clicks.",
    wrong: "Nothing burns if it is loose, but the drive simply vanishes. A loose SATA cable is a common reason for 'my drive is missing'.",
    diagram: { kind: "grid", rows: [[p("GND", "gnd"), p("A+", "sig"), p("A−", "sig"), p("GND", "gnd"), p("B−", "sig"), p("B+", "sig"), p("GND", "gnd")]] },
    legend: [["A±, B±", "Two data pairs. One sends, one receives."]] },

  { id: "fan4", name: "4-pin fan header", nick: "The fan's power and speedometer",
    where: "CPU_FAN, SYS_FAN, CHA_FAN and PUMP on the motherboard.",
    what: "Pin 1 is ground, pin 2 is 12 volts, pin 3 tells the board how fast the fan spins, and pin 4 (PWM) tells the fan how fast to spin.",
    rightWay: "A small plastic ridge on the header guides the plug. Older 3-pin fans fit too: they just leave pin 4 empty and are slowed down by lowering the voltage.",
    wrong: "Plugged in backwards by force, the fan will not spin. Too many fans on one header can burn the header out; use a powered fan hub.",
    diagram: { kind: "grid", rows: [[p("GND", "gnd"), p("12V", "v12"), p("SPEED", "sig"), p("PWM", "sig")]] },
    legend: [["SPEED", "The fan sends back pulses as it spins, so the board can count how fast it goes."], ["PWM", "The board blinks this wire on and off very fast to tell the fan how fast to go."]] },

  { id: "fpanel", name: "Front panel header (F_PANEL)", nick: "The doorbell wires",
    where: "Bottom-right corner of the motherboard.",
    what: "Where the case's power button, reset button and small lights connect. Pressing the power button simply joins the PWR pin to the GND pin next to it for a moment.",
    rightWay: "Match the words on the plugs (POWER SW, RESET SW, POWER LED, HDD LED) to the words printed by the pins. Buttons work either way round; lights have + and − and only light one way. The gap with no pin shows you which end is which.",
    wrong: "Nothing breaks, but the power button does nothing, or a light stays dark. Many boards put these pins in a different order, so always check the manual's picture. The layout here is the common one.",
    diagram: { kind: "grid", rows: [[p("PLED+", "sig"), p("PLED−", "gnd"), p("PWR", "on"), p("GND", "gnd"), null], [p("HDD+", "sig"), p("HDD−", "gnd"), p("GND", "gnd"), p("RST", "on"), p("NC", "nc")]] },
    legend: [["PLED", "Power light. Shines while the computer is on."], ["HDD", "Drive light. Flickers when the drives are busy."], ["PWR", "The power button."], ["RST", "The reset button."]] },

  { id: "usb2", name: "USB 2 header", nick: "The slow lane",
    where: "Along the bottom edge of the motherboard, labelled USB or F_USB.",
    what: "Nine pins for two USB 2 ports: 5 volts, a pair of data pins for each port, and ground.",
    rightWay: "The missing pin (bottom right here) must line up with the filled hole in the plug.",
    wrong: "It looks a lot like the HD Audio header, and on older boards like COM and FireWire headers. On those, the 5 volts can land on the wrong pin and damage parts.",
    diagram: { kind: "grid", rows: [[p("5V", "v5"), p("D−", "sig"), p("D+", "sig"), p("GND", "gnd"), p("NC", "nc")], [p("5V", "v5"), p("D−", "sig"), p("D+", "sig"), p("GND", "gnd"), null]] } },

  { id: "usb3", name: "USB 3 header (19-pin)", nick: "The fast lane",
    where: "Often on the right edge of the motherboard, sometimes lying on its side.",
    what: "Nineteen pins in a plastic box, for two fast USB 3 ports on the front of the case. It carries USB 2 data, extra fast pairs for sending and receiving, power and ground.",
    rightWay: "The box has a notch on one long side and a missing pin in one corner. Line both up, then press gently and straight, holding the plug, not the cable.",
    wrong: "These pins bend very easily, and a bent pin can short two pins together. Rocking the plug or pulling on the cable is the usual cause.",
    diagram: { kind: "grid", rows: [
      [null, p("5V", "v5"), p("RX−", "sig"), p("RX+", "sig"), p("GND", "gnd"), p("TX−", "sig"), p("TX+", "sig"), p("GND", "gnd"), p("D−", "sig"), p("D+", "sig")],
      [p("5V", "v5"), p("RX−", "sig"), p("RX+", "sig"), p("GND", "gnd"), p("TX−", "sig"), p("TX+", "sig"), p("GND", "gnd"), p("D−", "sig"), p("D+", "sig"), p("ID", "nc")],
    ] },
    legend: [["RX, TX", "Fast data pairs: one receives, one transmits (sends)."], ["D−, D+", "The older, slower USB 2 data pair."]] },

  { id: "audio", name: "HD Audio header", nick: "The headphone wires",
    where: "Bottom-left edge of the motherboard, labelled HD_AUDIO or AAFP.",
    what: "Carries left and right sound to the front headphone socket, the microphone back in, and 'sense' wires that tell the board when something is plugged in.",
    rightWay: "The missing pin is in the top row here, not the bottom like on USB 2. Match it to the filled hole on the plug marked HD AUDIO.",
    wrong: "Nothing burns, but a plug on the wrong header simply does nothing. Do not put the case's USB plug here.",
    diagram: { kind: "grid", rows: [[p("GND", "gnd"), p("DET", "sig"), p("MIC JD", "sig"), null, p("OUT JD", "sig")], [p("MIC L", "sig"), p("MIC R", "sig"), p("OUT R", "sig"), p("SENSE", "sig"), p("OUT L", "sig")]] },
    legend: [["OUT L / R", "Sound to the left and right of your headphones."], ["MIC L / R", "Sound from the microphone."], ["JD, DET, SENSE", "Tell the board when you plug something into the front sockets."]] },

  { id: "rgb12", name: "12V RGB header (4-pin)", nick: "The old colour lights",
    where: "On the motherboard edge, labelled 12V RGB or LED_C.",
    what: "One 12-volt pin and one pin each for green, red and blue. A whole strip glows the same colour at once.",
    rightWay: "The arrow on the plug goes on the 12V pin.",
    wrong: "Never plug 5-volt addressable lights in here. 12 volts is more than double what they can take and burns them out at once.",
    diagram: { kind: "grid", rows: [[p("12V", "v12"), p("G", "sig"), p("R", "sig"), p("B", "sig")]] } },

  { id: "argb5", name: "5V ARGB header (3-pin)", nick: "The rainbow lights",
    where: "On the motherboard edge, labelled 5V ARGB, ADD_GEN2 or JRAINBOW.",
    what: "5 volts, a data wire and ground. The data wire tells every single light its own colour, so you get rainbows and moving effects.",
    rightWay: "It has 3 pins in a 4-pin space, with one gap. The plug has one blocked hole that lines up with the gap.",
    wrong: "Its plug can also be pushed onto a 4-pin 12V header if you are not looking. The 12 volts burns the lights out at once. Read the label every time.",
    diagram: { kind: "grid", rows: [[p("5V", "v5"), p("DATA", "sig"), null, p("GND", "gnd")]] } },

  { id: "socket", name: "CPU socket pins", nick: "The brain's chair",
    where: "In the middle of the top half of the motherboard.",
    what: "Hundreds of tiny contacts (over a thousand on new boards) connect the processor to the board. On Intel and on AMD's AM5, the springy pins are in the socket (called LGA). On older AMD AM4, the pins stick out of the processor instead (called PGA).",
    rightWay: "Find the small gold triangle on one corner of the processor and the matching triangle on the socket. Line them up, lower the processor straight down without sliding it, then close the lever. It needs no pushing.",
    wrong: "A dropped processor or a finger in the socket bends pins. Bent pins mean missing memory, a dead computer or a costly repair. Keep the socket cover on until the processor goes in.",
    diagram: { kind: "socket" } },

  { id: "ram", name: "Memory stick notches", nick: "The puzzle piece",
    where: "On the bottom edge of every memory stick, and inside the memory slots.",
    what: "Memory sticks have a row of gold fingers with one notch. DDR4 and DDR5 have the notch in slightly different places, so the wrong type cannot go in.",
    rightWay: "Open the clips, line the notch up with the bump in the slot, then press both ends down firmly until the clips snap shut. It needs more force than you think, but only when it is lined up.",
    wrong: "If it will not go in, it is the wrong way round or the wrong type. Forcing it can crack the slot or the stick.",
    diagram: { kind: "edge", edges: [{ label: "DDR4", notches: [0.55] }, { label: "DDR5", notches: [0.5] }] } },

  { id: "m2", name: "M.2 keys", nick: "The stick's key",
    where: "On the end of an M.2 SSD, and in the M.2 slot on the board.",
    what: "M.2 sticks have notches called keys. Fast NVMe SSDs use the M key, a notch near one end. Wi-Fi cards use other keys. The key decides which slot a stick can go into.",
    rightWay: "Slide the stick into the slot at a slight angle, with its notch on the slot's bump. Press the far end down and fix it with the screw or clip.",
    wrong: "Fitting the slot is not always enough. Some slots only run SATA M.2 sticks, others only NVMe. The manual says which.",
    diagram: { kind: "edge", edges: [{ label: "M key (NVMe SSD)", notches: [0.2] }, { label: "B+M key (older SATA SSD)", notches: [0.2, 0.75] }] } },
];

export const connectorById = (id: string) => CONNECTORS.find((c) => c.id === id);
