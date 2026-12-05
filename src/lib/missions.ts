export type Tool = "look" | "multimeter" | "postcard" | "swap" | "software";

export const TOOLS: Record<Tool, { name: string; how: string }> = {
  look: { name: "Look and feel", how: "Your eyes and hands. Free, fast, and where every repair starts." },
  multimeter: { name: "Multimeter", how: "Measures voltage, resistance and whether a wire is broken. It tells you if power is really arriving." },
  postcard: { name: "POST card", how: "Plugs into the motherboard and shows a two-digit code for the start-up step the PC is stuck on." },
  swap: { name: "Swap a part", how: "Try a part you know is good. If the fault goes away, you have found the bad one." },
  software: { name: "Software check", how: "Built-in reports and tools on the device itself." },
};

export interface Check {
  /** Defaults to "look". */
  tool?: Tool;
  label: string;
  result: string;
  /** What the instrument's display shows, and what a healthy reading would be. */
  reading?: { value: string; expect?: string };
}

export interface Mission {
  id: string;
  device: "pc" | "laptop" | "printer";
  title: string;
  symptom: string;
  checks: Check[];
  options: { label: string; correct?: boolean; feedback: string }[];
  lesson: string;
}

export const MISSIONS: Mission[] = [
  { id: "pc-dead", device: "pc", title: "Dead after the move",
    symptom: "A customer moved their desk to another room. Now the PC does nothing at all when they press the power button. No lights, no fans.",
    checks: [
      { label: "Plug a lamp into the same wall outlet", result: "The lamp lights up. The outlet is fine." },
      { label: "Look at the back of the power supply", result: "The rocker switch next to the power cable is on \"O\"." },
      { label: "Push on the power cable", result: "It is fully seated at both ends." },
    ],
    options: [
      { label: "Replace the power supply", feedback: "Too early. Nothing shows the supply is broken, and that costs money." },
      { label: "Flip the power supply's rocker switch to \"I\"", correct: true, feedback: "The switch was knocked off during the move. The PC starts normally." },
      { label: "Reinstall the operating system", feedback: "Software can't be the cause when there are no lights or fans at all." },
    ],
    lesson: "No lights and no fans means a power problem. Check the free things first: outlet, cable, switch." },
  { id: "pc-beeps", device: "pc", title: "Three beeps, black screen",
    symptom: "The owner blew the dust out of their PC. Since then it beeps three times on start-up and shows no picture.",
    checks: [
      { label: "Check the monitor cable", result: "Firmly connected at both ends, and the monitor works with a laptop." },
      { label: "Look at the memory sticks", result: "One stick sits slightly higher than the other and its clip is open." },
      { label: "Look at the graphics card", result: "Fully in its slot, power cable connected." },
    ],
    options: [
      { label: "Press the memory stick down until its clip snaps shut", correct: true, feedback: "The stick was knocked loose during cleaning. One short beep, and the picture is back." },
      { label: "Buy a new monitor", feedback: "The monitor works with another device, so it is not the problem." },
      { label: "Replace the graphics card", feedback: "The card is seated and powered. The beeps point somewhere else." },
    ],
    lesson: "Beeps are the motherboard talking. Repeating beeps with no picture very often mean memory that is missing or not seated." },
  { id: "pc-shutdown", device: "pc", title: "Shuts down mid-game",
    symptom: "The PC is fine for browsing, but switches itself off about ten minutes into any game. It has worked well for three years.",
    checks: [
      { tool: "software", label: "Watch the CPU temperature while gaming", result: "It climbs to 98 °C just before the shutdown." },
      { label: "Look at the CPU cooler", result: "The fins are packed with a grey mat of dust." },
      { label: "Add up the power the parts need", result: "About 450 W. The power supply is 750 W, so there is plenty." },
    ],
    options: [
      { label: "Buy a bigger power supply", feedback: "The supply has plenty of spare capacity. The temperature is the clue." },
      { label: "Clean the cooler and apply fresh thermal paste", correct: true, feedback: "Temperatures drop to 70 °C under load and the shutdowns stop." },
      { label: "Add more memory", feedback: "Low memory makes a PC slow, not hot. It does not switch it off." },
    ],
    lesson: "Shutting off under load is heat or power. Measure the temperature before buying parts." },
  { id: "lap-charge", device: "laptop", title: "Won't charge",
    symptom: "A laptop is plugged in but the battery keeps draining. The battery icon never shows the charging symbol.",
    checks: [
      { label: "Look at the light on the charger", result: "It is off, even when plugged straight into the wall." },
      { label: "Try a different wall outlet", result: "No change." },
      { label: "Inspect the charger cable", result: "The cable is frayed and kinked where it meets the plug." },
      { tool: "software", label: "Open the battery health report", result: "Battery health is 91 %." },
    ],
    options: [
      { label: "Replace the battery", feedback: "The battery is healthy. It simply isn't receiving any power." },
      { label: "Replace the charger", correct: true, feedback: "With a new charger the light comes on and the battery charges." },
      { label: "Update the graphics driver", feedback: "A graphics driver has nothing to do with charging." },
    ],
    lesson: "Follow the power from the wall inwards: outlet, charger, cable, port, battery. Stop at the first thing that fails." },
  { id: "lap-hot", device: "laptop", title: "Hot and slow",
    symptom: "A two-year-old laptop has become very slow. The fan is loud all the time and the underside is too hot to rest on your legs.",
    checks: [
      { tool: "software", label: "Open Task Manager", result: "CPU use is only 12 %, but its speed is being held far below normal." },
      { label: "Shine a light into the vents", result: "The vents are clogged with dust and lint." },
      { label: "Ask how the laptop is used", result: "Mostly on a bed, on top of a blanket." },
    ],
    options: [
      { label: "Clean the vents and fan, and use it on a hard surface", correct: true, feedback: "With air flowing again it runs cool, quiet and at full speed." },
      { label: "Install an antivirus program", feedback: "Nothing is using the CPU, so malware is unlikely. The heat is the clue." },
      { label: "Replace the drive", feedback: "A failing drive doesn't make a laptop hot or its fan loud." },
    ],
    lesson: "A hot laptop slows itself down on purpose to protect its CPU. Fix the airflow and the speed returns." },
  { id: "lap-wifi", device: "laptop", title: "No Wi-Fi",
    symptom: "A laptop suddenly shows no wireless networks. Phones in the same room connect without trouble.",
    checks: [
      { label: "Look at the keyboard", result: "The small light on the aeroplane key is on." },
      { tool: "software", label: "Open Device Manager", result: "The wireless adapter is listed and reports no errors." },
      { label: "Check the router", result: "All lights are normal and other devices are online." },
    ],
    options: [
      { label: "Restart the router", feedback: "Other devices are online, so the router is fine." },
      { label: "Replace the wireless card", feedback: "Device Manager shows the card working. Nothing points to a hardware fault." },
      { label: "Turn off aeroplane mode", correct: true, feedback: "The key was pressed by accident. The network list comes straight back." },
    ],
    lesson: "When one device has a problem and the others don't, the fault is on that device. Check its switches and settings first." },
  { id: "prn-jam", device: "printer", title: "The jam that isn't there",
    symptom: "A printer reports a paper jam and refuses to print, but the paper tray and the output slot both look clear.",
    checks: [
      { label: "Open the rear access door", result: "A small torn scrap of paper is stuck by the rollers." },
      { label: "Check the paper tray", result: "The paper is stacked neatly and below the fill line." },
      { label: "Turn the printer off and on", result: "The same jam error returns." },
    ],
    options: [
      { label: "Replace the ink cartridges", feedback: "Ink has nothing to do with a paper jam." },
      { label: "Remove the scrap through the rear door", correct: true, feedback: "The sensor is clear and the printer goes back to Ready." },
      { label: "Reinstall the printer driver", feedback: "The error comes from a sensor inside the printer, not from the computer." },
    ],
    lesson: "A jam error with no visible paper usually means a small scrap is blocking a sensor. Open every door before giving up." },
  { id: "prn-streaks", device: "printer", title: "Stripes across the page",
    symptom: "An inkjet printer that sat unused for two months now prints with white horizontal stripes through text and pictures.",
    checks: [
      { tool: "software", label: "Check the ink levels", result: "All cartridges are above 60 %." },
      { tool: "software", label: "Print a nozzle check pattern", result: "Several lines in the pattern are missing." },
      { tool: "software", label: "Check the paper setting", result: "Plain paper is selected, which matches the paper in the tray." },
    ],
    options: [
      { label: "Run the head-cleaning cycle", correct: true, feedback: "After two cycles the nozzle pattern is complete and prints are solid again." },
      { label: "Buy new cartridges", feedback: "There is plenty of ink. It just can't get out." },
      { label: "Use thicker paper", feedback: "The paper setting already matches. Paper doesn't cause missing lines." },
    ],
    lesson: "Ink dries in the nozzles when an inkjet sits unused. A nozzle check shows it, and head cleaning clears it." },
  { id: "prn-offline", device: "printer", title: "Printer offline",
    symptom: "An office wireless printer shows as \"Offline\" on one PC. Print jobs pile up in the queue and nothing comes out.",
    checks: [
      { label: "Read the printer's own screen", result: "It says Ready, and shows it is connected to the network \"Office-Guest\"." },
      { tool: "software", label: "Check the PC's network", result: "The PC is connected to \"Office\"." },
      { tool: "software", label: "Open the print queue", result: "Six jobs are waiting. The first one shows an error." },
    ],
    options: [
      { label: "Replace the toner", feedback: "The printer says Ready. It never received the jobs." },
      { label: "Buy a new printer", feedback: "The printer works. It just can't be reached." },
      { label: "Put the printer on the same network as the PC, then clear the queue", correct: true, feedback: "The printer shows as online and the next job prints at once." },
    ],
    lesson: "\"Offline\" means the PC can't reach the printer. Check that both are on the same network before anything else." },

  { id: "pc-rail", device: "pc", title: "Dies the moment a game loads",
    symptom: "A PC starts and browses the web, but cuts out or restarts whenever a game begins loading. Temperatures are normal.",
    checks: [
      { tool: "multimeter", label: "Measure the 12 V line on the power supply while a game loads", result: "The 12 V line sags badly under load. Anything below 11.4 V is out of range.", reading: { value: "10.2 V", expect: "12.0 V" } },
      { tool: "multimeter", label: "Measure the 5 V line", result: "Steady and within range.", reading: { value: "5.04 V", expect: "5.0 V" } },
      { tool: "software", label: "Read the temperatures", result: "CPU 61 °C and graphics card 68 °C just before the cut-out. Both are fine." },
      { tool: "look", label: "Inspect the power supply", result: "It is eight years old and the fan grille is thick with dust." },
    ],
    options: [
      { label: "Replace the power supply", correct: true, feedback: "With a new supply the 12 V line holds at 12.1 V under load and the crashes stop." },
      { label: "Replace the graphics card", feedback: "The card is cool and works until the voltage drops. It is being starved, not failing." },
      { label: "Reapply thermal paste", feedback: "Temperatures are normal, so heat is not the cause." },
    ],
    lesson: "A worn power supply can hold up at idle and collapse under load. Measure the 12 V line while the PC is working hard." },
  { id: "pc-clock", device: "pc", title: "Forgets what day it is",
    symptom: "Every time this PC is unplugged, it starts with the date set to years ago and asks to enter setup. Otherwise it works.",
    checks: [
      { tool: "multimeter", label: "Measure the coin battery on the motherboard", result: "A healthy one reads about 3 V. This one is nearly flat.", reading: { value: "1.42 V", expect: "3.0 V" } },
      { tool: "look", label: "Find the coin battery", result: "A silver CR2032 cell in a clip near the graphics-card slot. It looks original." },
      { tool: "software", label: "Check the clock after a restart without unplugging", result: "The time is kept. It is only lost when wall power is removed." },
    ],
    options: [
      { label: "Reinstall the operating system", feedback: "The settings are lost before the operating system even starts." },
      { label: "Replace the coin battery", correct: true, feedback: "A new CR2032 reads 3.2 V. The clock and settings now survive being unplugged." },
      { label: "Replace the motherboard", feedback: "A two-dollar battery is the usual cause. Try that long before a new board." },
    ],
    lesson: "The coin battery keeps the clock and settings alive when the PC has no power. A lost date after unplugging means it is flat." },
  { id: "pc-postcode", device: "pc", title: "Fans spin, nothing else",
    symptom: "A newly upgraded PC spins its fans but shows no picture and makes no beeps. The owner added a second memory stick yesterday.",
    checks: [
      { tool: "postcard", label: "Plug in the POST card and power on", result: "The code stops at 55. On this board, 55 means no usable memory was found.", reading: { value: "55", expect: "A0" } },
      { tool: "swap", label: "Start with only the old stick installed", result: "The PC starts normally and the POST card runs through to A0." },
      { tool: "swap", label: "Start with only the new stick installed", result: "Stuck at code 55 again, in every slot." },
      { tool: "look", label: "Compare the two sticks", result: "Both are DDR4 and both sit fully in their slots with the clips closed." },
    ],
    options: [
      { label: "Replace the motherboard", feedback: "The board starts fine with the old stick, so its slots work." },
      { label: "Return the new memory stick as faulty", correct: true, feedback: "A replacement stick works in every slot, alone and alongside the old one." },
      { label: "Buy a bigger power supply", feedback: "The fans spin and the old stick works, so power is fine." },
    ],
    lesson: "When there is no picture and no beep, a POST card says where start-up stops. Then test one part at a time to find the bad one." },
  { id: "lap-jack", device: "laptop", title: "Dead with a good charger",
    symptom: "A laptop will not turn on or charge. The owner already bought a new charger and nothing changed.",
    checks: [
      { tool: "multimeter", label: "Measure the charger's plug", result: "The charger is giving the right voltage.", reading: { value: "19.4 V", expect: "19.5 V" } },
      { tool: "look", label: "Wiggle the plug in the laptop's charging port", result: "The port is loose and rocks from side to side. The charging light flickers once." },
      { tool: "multimeter", label: "Measure where the charging port meets the motherboard", result: "Power is not getting past the port.", reading: { value: "0.0 V", expect: "19.5 V" } },
      { tool: "swap", label: "Try a charged battery from an identical laptop", result: "It turns on and runs normally on the borrowed battery." },
    ],
    options: [
      { label: "Buy another charger", feedback: "The charger measures 19.4 V. It is doing its job." },
      { label: "Replace the charging port", correct: true, feedback: "With a new port, 19.5 V reaches the board and the battery charges." },
      { label: "Replace the motherboard", feedback: "It runs fine on a charged battery, so the board works." },
    ],
    lesson: "Measure along the path of the power. It was fine at the charger and gone after the port, so the fault lies between those two points." },
  { id: "lap-dim", device: "laptop", title: "Running, but the screen is black",
    symptom: "A laptop starts, its fan runs and it plays the start-up sound, but the screen stays black.",
    checks: [
      { tool: "look", label: "Shine a torch at the screen", result: "No faint picture at all. The panel is showing nothing, not just dark." },
      { tool: "swap", label: "Connect an external monitor", result: "The desktop appears on the external monitor straight away." },
      { tool: "look", label: "Slowly open and close the lid", result: "At one angle the laptop's own screen flickers on for a moment." },
      { tool: "software", label: "Check the display settings on the external monitor", result: "The built-in display is listed and enabled." },
    ],
    options: [
      { label: "Reinstall the graphics driver", feedback: "The picture is fine on an external monitor, so the graphics side works." },
      { label: "Replace the motherboard", feedback: "The board is producing a picture. It is not reaching the laptop's own screen." },
      { label: "Reseat or replace the display cable through the hinge", correct: true, feedback: "The cable had worked loose at the hinge. Reseated, the screen stays on at every angle." },
    ],
    lesson: "A screen that comes back at certain lid angles points to the cable running through the hinge, which bends every time the lid moves." },
  { id: "lap-swollen", device: "laptop", title: "Lasts twenty minutes",
    symptom: "A four-year-old laptop runs for about twenty minutes on battery. The owner also says the trackpad has become hard to click.",
    checks: [
      { tool: "software", label: "Open the battery health report", result: "The battery was designed for 50 Wh and now holds 11 Wh.", reading: { value: "11 Wh", expect: "50 Wh" } },
      { tool: "look", label: "Look at the trackpad and the base", result: "The trackpad is raised on one side and the base no longer sits flat on the desk." },
      { tool: "multimeter", label: "Measure the charger's plug", result: "The charger is fine.", reading: { value: "19.6 V", expect: "19.5 V" } },
    ],
    options: [
      { label: "Calibrate the battery by draining it fully", feedback: "Never stress a battery that is pushing the case apart. It is swollen." },
      { label: "Stop using it and replace the swollen battery", correct: true, feedback: "The old battery had swollen and was pressing on the trackpad. A new one restores the run time." },
      { label: "Replace the trackpad", feedback: "The trackpad is being pushed up from underneath. It is a symptom, not the fault." },
    ],
    lesson: "A bulging base or a lifted trackpad means a swollen battery. Stop charging it and replace it; a swollen battery can catch fire." },
  { id: "prn-fuser", device: "printer", title: "The print rubs off",
    symptom: "A laser printer produces pages that look right, but the text smears when touched and leaves black dust on your fingers.",
    checks: [
      { tool: "look", label: "Rub a fresh page with a finger", result: "The toner wipes straight off. It was never melted onto the paper." },
      { tool: "look", label: "Feel the page as it comes out", result: "It is cold. Pages from a working laser printer come out warm." },
      { tool: "multimeter", label: "Measure the fuser's heating element with the printer unplugged", result: "The meter shows an open circuit. The heater is broken.", reading: { value: "OL", expect: "15 Ω" } },
      { tool: "software", label: "Read the printer's error log", result: "It lists repeated fuser warm-up errors." },
    ],
    options: [
      { label: "Replace the toner cartridge", feedback: "The toner reaches the page properly. It just is not being melted on." },
      { label: "Replace the fuser unit", correct: true, feedback: "With a new fuser, pages come out warm and the print no longer rubs off." },
      { label: "Use different paper", feedback: "Paper cannot make a page come out cold." },
    ],
    lesson: "A laser printer melts toner onto the page with a heated roller called the fuser. Cold pages with loose toner mean the fuser is not heating." },
  { id: "prn-dead", device: "printer", title: "No lights at all",
    symptom: "An inkjet printer shows no lights and does not react to its power button. It worked last week.",
    checks: [
      { tool: "swap", label: "Plug a lamp into the same outlet", result: "The lamp works, so the outlet is live." },
      { tool: "multimeter", label: "Measure the output of the printer's power adapter", result: "The adapter is putting out nothing.", reading: { value: "0.0 V", expect: "24 V" } },
      { tool: "look", label: "Inspect the adapter and its cable", result: "No damage to see, but the adapter is completely cold after an hour plugged in." },
    ],
    options: [
      { label: "Replace the power adapter", correct: true, feedback: "A matching 24 V adapter brings the printer straight back to life." },
      { label: "Replace the ink cartridges", feedback: "Empty cartridges give a warning light. They do not kill the power." },
      { label: "Replace the printer", feedback: "The printer may be fine. Nothing is reaching it." },
    ],
    lesson: "With no lights at all, check that power arrives before suspecting the device. An adapter with no output is a cheap fix." },
  { id: "prn-usb", device: "printer", title: "The PC cannot see it",
    symptom: "A printer connected by USB is switched on and shows Ready, but the PC acts as if nothing is plugged in.",
    checks: [
      { tool: "software", label: "Open Device Manager and plug the cable in", result: "Nothing appears and there is no connection sound." },
      { tool: "multimeter", label: "Test the USB cable's data wires for continuity", result: "One data wire is broken inside the cable.", reading: { value: "OL", expect: "0.3 Ω" } },
      { tool: "swap", label: "Try a different USB cable", result: "The PC plays the connection sound and the printer appears at once." },
      { tool: "swap", label: "Try a different USB port with the old cable", result: "Still nothing on any port." },
    ],
    options: [
      { label: "Reinstall the printer driver", feedback: "A driver cannot help when the PC does not detect anything at all." },
      { label: "Replace the USB cable", correct: true, feedback: "With a new cable the printer is detected and prints." },
      { label: "Replace the PC's USB ports", feedback: "The ports work with a good cable." },
    ],
    lesson: "Cables fail more often than ports or printers. Swapping in a known-good cable is the fastest test there is." },
];
