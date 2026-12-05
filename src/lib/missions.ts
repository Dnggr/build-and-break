export interface Mission {
  id: string;
  device: "pc" | "laptop" | "printer";
  title: string;
  symptom: string;
  checks: { label: string; result: string }[];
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
      { label: "Watch the CPU temperature while gaming", result: "It climbs to 98 °C just before the shutdown." },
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
      { label: "Open the battery health report", result: "Battery health is 91 %." },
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
      { label: "Open Task Manager", result: "CPU use is only 12 %, but its speed is being held far below normal." },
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
      { label: "Open Device Manager", result: "The wireless adapter is listed and reports no errors." },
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
      { label: "Check the ink levels", result: "All cartridges are above 60 %." },
      { label: "Print a nozzle check pattern", result: "Several lines in the pattern are missing." },
      { label: "Check the paper setting", result: "Plain paper is selected, which matches the paper in the tray." },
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
      { label: "Check the PC's network", result: "The PC is connected to \"Office\"." },
      { label: "Open the print queue", result: "Six jobs are waiting. The first one shows an error." },
    ],
    options: [
      { label: "Replace the toner", feedback: "The printer says Ready. It never received the jobs." },
      { label: "Buy a new printer", feedback: "The printer works. It just can't be reached." },
      { label: "Put the printer on the same network as the PC, then clear the queue", correct: true, feedback: "The printer shows as online and the next job prints at once." },
    ],
    lesson: "\"Offline\" means the PC can't reach the printer. Check that both are on the same network before anything else." },
];
