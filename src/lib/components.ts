/** One page of the Components guide. Written for a child: short sentences, one idea each, no word left unexplained. */
export interface Component {
  id: string;
  /** Which 3D model to show (see Showcase). */
  model: string;
  name: string;
  /** A friendly nickname, shown under the name. */
  nick: string;
  like: string;
  does: string;
  where: string;
  plugs: string;
  choose: string;
  careful: string;
  fact: string;
  words: [string, string][];
}

/** The order electricity and information travel through a PC, told as a short story. */
export const STORY: [string, string][] = [
  ["Power comes in", "The power supply takes electricity from the wall and makes it gentle enough for the tiny parts inside."],
  ["The board shares it out", "The motherboard is a big board full of tiny roads. Power and messages travel along them to every part."],
  ["The brain thinks", "The processor does the thinking. It follows instructions, one after another, billions of times every second."],
  ["The desk holds today's work", "Memory is the desk where the brain keeps what it is working on right now. When the power goes off, the desk is cleared."],
  ["The cupboard keeps things safe", "The drive is the cupboard. Games, photos and homework stay in it even when the computer is off."],
  ["The artist draws", "The graphics card turns numbers into pictures and sends them down a cable to the screen."],
  ["Fans keep it cool", "All that work makes heat. Coolers and fans carry the heat away so nothing gets too hot."],
];

export const COMPONENTS: Component[] = [
  { id: "case", model: "case", name: "Case", nick: "The house",
    like: "A house. Every part of the computer lives inside it, and its walls keep out dust, spills and curious fingers.",
    does: "It holds every part in the right place, lets cool air in and hot air out, and gives you the power button and a few sockets on the front.",
    where: "It is the big box you see on or under the desk. Everything else goes inside it.",
    plugs: "The power button, the front USB sockets and the headphone socket each have a thin wire. All three wires go to the bottom edge of the motherboard.",
    choose: "Cases come in sizes, like shoes. A big case fits long graphics cards and tall coolers. A small case saves space on the desk, but not every part fits inside. Always check the sizes written on the box.",
    careful: "The metal edges inside can be sharp. Go slowly, and never push a part that does not want to go in.",
    fact: "Most cases have one side made of glass or a panel that comes off, so you can reach inside to build.",
    words: [["Tower", "A case that stands up tall."], ["Side panel", "The wall of the case that comes off."], ["Drive bay", "A shelf inside the case for a hard drive."]] },

  { id: "standoffs", model: "case", name: "Standoffs", nick: "The little stilts",
    like: "Stilts. They hold the motherboard up, a tiny bit away from the metal wall of the case.",
    does: "The back of the motherboard is covered in tiny metal dots that carry electricity. If those dots touch the metal case, the electricity goes the wrong way. Standoffs keep a small gap so that never happens.",
    where: "They are small gold-coloured posts screwed into the inside wall of the case. The motherboard sits on top of them.",
    plugs: "Nothing plugs into them. The motherboard's screws go through the board and into the standoffs.",
    choose: "Use one standoff under every screw hole of your motherboard, and none anywhere else.",
    careful: "They must go in before the motherboard. If you forget them, the board touches the case and sparks. This is called a short circuit.",
    fact: "They are made of brass, a soft golden metal, so their threads do not damage the case.",
    words: [["Short circuit", "When electricity takes a shortcut it should not take. It can break parts."], ["Tray", "The flat metal wall the motherboard is fixed to."]] },

  { id: "ioshield", model: "shield", name: "I/O shield", nick: "The window frame",
    like: "A window frame. The motherboard's sockets poke through its holes, and it fills the gaps around them.",
    does: "It closes the opening at the back of the case so dust and fingers stay out. The little pictures on it show what each socket is for.",
    where: "At the back of the case, in the rectangle-shaped hole near the top.",
    plugs: "Nothing. It just clicks into the hole.",
    choose: "Every motherboard comes with its own shield, made for its own sockets. Use the one from the same box.",
    careful: "It goes in before the motherboard. People forget it all the time, and then have to take the whole board out again.",
    fact: "I/O means in and out. It is where things like the keyboard, mouse and screen send information in and out of the computer.",
    words: [["I/O", "Short for input and output: information going in and coming out."], ["Port", "A socket you plug a cable into."]] },

  { id: "mobo", model: "mobo", name: "Motherboard", nick: "The city",
    like: "A city with roads. Every part is a building, and the motherboard is the ground and the streets that join them all together.",
    does: "It carries power and messages between all the parts. Nothing can talk to anything else without it.",
    where: "It is the biggest flat board in the computer. It lies against the inside wall of the case, on top of the standoffs.",
    plugs: "Almost everything. The processor, the memory, the graphics card and the fast SSD sit right on it. Two power cables come from the power supply. The case's button and sockets plug into its bottom edge.",
    choose: "Read two things on the box. The socket name tells you which processors fit. The memory type, DDR4 or DDR5, tells you which memory fits. Those two labels must match the parts you buy.",
    careful: "Hold it by its edges, like a photo. Do not touch the shiny parts, and never bend it.",
    fact: "The thin lines you can see on it are real copper wires, pressed flat. A board can have many layers of them stacked like a sandwich.",
    words: [["Socket", "The square seat where the processor sits."], ["Slot", "A long opening that a card or memory stick pushes into."], ["Header", "A small group of pins that a thin wire plugs onto."]] },

  { id: "cpu", model: "cpu", name: "Processor (CPU)", nick: "The brain",
    like: "The brain. It does all the thinking for the computer.",
    does: "It reads instructions and follows them, one tiny step at a time, but so fast that it does billions of steps every second. Every click, every game and every video is the processor following instructions.",
    where: "In the square socket near the top of the motherboard. You usually cannot see it, because the cooler sits on top of it.",
    plugs: "It only sits in its socket. It has hundreds of tiny gold contacts underneath that touch the motherboard.",
    choose: "The socket name on the processor must be exactly the same as the socket name on the motherboard. An AM5 processor only fits an AM5 board. Also check if it has built-in graphics. If it does not, you need a graphics card to see a picture.",
    careful: "Never push it. It only fits one way: match the little gold triangle on its corner with the mark on the socket, and let it drop in gently. Bent pins can break it for good.",
    fact: "A processor is made mostly from sand. The sand is melted, cleaned and turned into a thin slice with billions of tiny switches drawn on it.",
    words: [["Core", "One worker inside the processor. More cores can do more jobs at once."], ["Built-in graphics", "A small picture-maker inside some processors."], ["Watt", "A way to measure how much electricity something uses, and how much heat it makes."]] },

  { id: "paste", model: "cpu", name: "Thermal paste", nick: "The heat bridge",
    like: "Butter on toast. It fills all the tiny holes so the two sides touch everywhere.",
    does: "The top of the processor and the bottom of the cooler look smooth, but they have tiny bumps you cannot see. Air gets stuck in those bumps, and air is bad at moving heat. The paste fills them, so the heat can cross into the cooler.",
    where: "A small grey dot, right in the middle of the processor's metal lid.",
    plugs: "Nothing. The cooler presses down and squashes it into a thin layer.",
    choose: "Any thermal paste works. Some coolers already have paste on the bottom, so look before you add more.",
    careful: "Use a dot the size of a pea. Too little leaves gaps. Too much squeezes out and makes a mess.",
    fact: "Without paste, a processor can get hotter than boiling water in less than a minute.",
    words: [["Thermal", "About heat."], ["Overheat", "To get too hot to work safely."]] },

  { id: "cooler", model: "cooler", name: "Cooler", nick: "The ice pack",
    like: "An ice pack on a hot forehead. It pulls the heat out of the processor.",
    does: "The processor gets very hot when it thinks. The cooler's metal soaks up the heat and spreads it into lots of thin metal fins. A fan blows air across the fins and carries the heat away.",
    where: "Right on top of the processor. A liquid cooler also has a big flat radiator with fans under the roof of the case.",
    plugs: "Its fan has a thin wire that plugs into the pins marked CPU_FAN on the motherboard. That is how the fan gets power.",
    choose: "A hotter processor needs a bigger cooler. Compare the watts: the cooler's number must be the same as, or bigger than, the processor's number. Tall coolers also need a case that is deep enough.",
    careful: "Do not forget to plug in the fan wire. If the fan is not spinning, the computer stops and shows a warning to protect the processor.",
    fact: "A liquid cooler does not use plain water from the tap. It is a sealed loop that pumps a special liquid round and round, like the radiator in a car.",
    words: [["Fins", "Thin sheets of metal that give heat lots of room to escape."], ["Heat pipe", "A copper tube that moves heat very quickly."], ["Radiator", "A flat grid of fins that liquid flows through to cool down."]] },

  { id: "ram", model: "ram", name: "Memory (RAM)", nick: "The desk",
    like: "A desk. The bigger the desk, the more books you can have open at the same time.",
    does: "It holds whatever the computer is working on right now, so the processor can reach it very quickly. When you switch the computer off, the desk is wiped clean.",
    where: "Long thin sticks that stand up in the slots next to the processor.",
    plugs: "Just the slots. No wires. Open the little clips, line up the notch, and press until the clips snap shut by themselves.",
    choose: "Memory comes in types, such as DDR4 and DDR5. The type must match the motherboard. They look alike, but the notch in the gold edge is in a different place, so the wrong kind cannot go in. More gigabytes means a bigger desk.",
    careful: "You need to push quite hard, and that is normal. If the clips have not closed, the stick is not all the way in, and the computer will only beep.",
    fact: "Memory is thousands of times faster than a hard drive, which is why the computer copies things onto the desk before working on them.",
    words: [["Gigabyte (GB)", "A way to measure how much something can hold. One gigabyte is about 250 songs."], ["Notch", "A small gap cut into the gold edge of the stick."], ["Kit", "Two or more matching sticks sold together."]] },

  { id: "ssd", model: "ssd", name: "M.2 SSD", nick: "The fast cupboard",
    like: "A cupboard where you keep your things. They are still there tomorrow, even after the lights go off.",
    does: "It stores everything for a long time: the system that runs the computer, your games, your photos and your homework. An SSD has no moving parts, so it finds things almost instantly.",
    where: "A small stick, about the size of a piece of chewing gum, lying flat on the motherboard between the processor and the graphics card.",
    plugs: "Only its slot on the motherboard. The slot gives it both power and a way to talk, so it needs no cables at all.",
    choose: "Look for the words M.2 and NVMe on both the drive and the motherboard. Then pick how much space you want: more gigabytes holds more things.",
    careful: "It is held down by one very tiny screw. Do not lose it! Slide the stick in at a slant, press it flat, then add the screw.",
    fact: "SSD stands for solid-state drive. Solid-state means nothing inside it moves.",
    words: [["Storage", "Space for keeping things for a long time."], ["Boot", "What a computer does when it starts up."], ["NVMe", "The fast way an M.2 SSD talks to the motherboard."]] },

  { id: "sata", model: "sata", name: "Hard drives and SATA SSDs", nick: "The big cupboard",
    like: "A bigger, cheaper cupboard. It holds lots and lots, but it takes a little longer to find things.",
    does: "A hard drive stores things on shiny spinning discs, a bit like a record player. A SATA SSD does the same job with no moving parts. Both give you extra room for files.",
    where: "On a shelf called a drive bay, at the bottom front of the case. They do not sit on the motherboard.",
    plugs: "Two cables, and both are needed. A thin one carries the files to the motherboard. A wider one brings power from the power supply. Both plugs are shaped like the letter L, so they only fit one way.",
    choose: "Any SATA drive works with any motherboard that has a free SATA socket. Hard drives are big and cheap. SATA SSDs are small and faster.",
    careful: "If you forget one of the two cables, the computer cannot find the drive. Also be gentle with hard drives: a bump while they are spinning can hurt them.",
    fact: "The discs inside a hard drive spin about 120 times every second.",
    words: [["SATA", "The name of the plug and cable these drives use."], ["Terabyte (TB)", "A thousand gigabytes. Room for hundreds of games."]] },

  { id: "gpu", model: "gpu", name: "Graphics card (GPU)", nick: "The artist",
    like: "An artist who paints super fast. It paints a brand new picture for the screen many times every second.",
    does: "It works out the colour of every tiny dot on the screen. Games and videos need millions of dots painted again and again, and the graphics card is built just for that.",
    where: "It is the biggest card in the computer, with its own fans. It plugs into the long slot under the processor and sticks out sideways.",
    plugs: "It pushes into the long slot on the motherboard. Big cards also need their own power cable from the power supply. The screen's cable plugs into the back of the card.",
    choose: "Any graphics card fits any motherboard. What you must check is its length, so it fits inside your case, and how many watts it needs, so your power supply is strong enough.",
    careful: "If you have a graphics card, plug the screen into the card, not into the motherboard. This is the most common mistake of all, and it gives a black screen.",
    fact: "A strong graphics card can use more electricity than all the other parts of the computer put together.",
    words: [["Pixel", "One tiny dot of the picture on a screen."], ["PCIe", "The name of the long slot the card plugs into."], ["Frame", "One whole picture. Games show many frames every second."]] },

  { id: "psu", model: "psu", name: "Power supply (PSU)", nick: "The heart",
    like: "The heart. It pumps energy to every part of the body.",
    does: "Electricity from the wall is much too strong for the tiny parts in a computer. The power supply changes it into gentle electricity and sends it out through its cables.",
    where: "A heavy metal box with a fan, at the bottom back of the case. The wall cable plugs into it from outside.",
    plugs: "It has a bundle of cables: a wide one for the motherboard, one for the processor, one for the graphics card and one for drives.",
    choose: "Every power supply has a number of watts on it. Add up the watts of the processor and the graphics card, add a little extra for everything else, and choose a power supply with a bigger number than that.",
    careful: "Never open a power supply. It can hold a dangerous shock even after it is unplugged. Some cheap ones have a little red switch that must match the electricity in your country.",
    fact: "A good power supply wastes very little electricity as heat. The medals on the box (bronze, gold, platinum) tell you how little.",
    words: [["Watt (W)", "A measure of how much electricity something uses."], ["Volt (V)", "A measure of how hard electricity pushes."], ["Outlet", "The socket in the wall."]] },

  { id: "fans", model: "fan", name: "Fans and airflow", nick: "The lungs",
    like: "Lungs. The computer breathes cool air in and hot air out.",
    does: "Fans at the front pull cool air into the case. Fans at the back and the top push the hot air out. The air moving through is called airflow.",
    where: "Behind the front of the case, on the back wall, and under the roof.",
    plugs: "Each fan has a thin wire that goes onto pins on the motherboard marked SYS_FAN or CHA_FAN.",
    choose: "Fans are measured across, in millimetres. 120 and 140 are the usual sizes. The case tells you which sizes fit in which places.",
    careful: "A fan only blows one way. Look for the little arrow on its side so you do not blow hot air back in. Keep fingers and wires away from spinning blades.",
    fact: "Hot air rises all by itself. That is why fans at the top of the case push air out, not in.",
    words: [["Intake", "A fan that pulls air in."], ["Exhaust", "A fan that pushes air out."], ["Airflow", "Air moving through the case."]] },

  { id: "cables", model: "rig", name: "Power cables", nick: "The food pipes",
    like: "Drinking straws. Each one carries energy from the power supply to one hungry part.",
    does: "They carry electricity. Without them a part has no energy, and nothing happens.",
    where: "They all start at the power supply. The widest one goes to the right side of the motherboard. One goes to the top-left corner of the board, for the processor. One goes to the edge of the graphics card. One goes to the drives in the bay.",
    plugs: "Every plug has its own shape, and each socket only takes its own plug. Push until you hear or feel a click.",
    choose: "Read the word on the plug. The processor's cable says CPU. The graphics card's cable says PCIe. They look almost the same, but they are not the same.",
    careful: "If a plug does not go in easily, it is the wrong plug or it is upside down. Never force it. And always switch off and unplug from the wall before you touch any cable.",
    fact: "The biggest plug has 24 pins. Each little pin carries its own part of the power.",
    words: [["Pin", "One small metal contact inside a plug."], ["Clip", "The small latch on a plug that clicks to hold it in."], ["Connector", "Another word for a plug."]] },

  { id: "headers", model: "mobo", name: "Small wires and headers", nick: "The nerves",
    like: "Nerves. They are thin, and they carry small messages, like \"the button was pressed\".",
    does: "They join the case's power button, lights, front USB sockets and headphone socket to the motherboard. The cooler's fan wire is one of them too.",
    where: "They plug onto small groups of pins, called headers, around the edges of the motherboard. Most are along the bottom edge. Each has its name printed next to it in tiny white letters.",
    plugs: "The power button goes to F_PANEL. The front USB sockets go to the USB header. The headphone socket goes to HD_AUDIO. The cooler's fan goes to CPU_FAN.",
    choose: "You do not buy these. They come with the case and the cooler. Just read the tiny names and match them.",
    careful: "The pins are thin and bend easily. Push plugs straight down. If you forget the power button wire, pressing the button does nothing at all.",
    fact: "The power button does not switch the electricity itself. It only sends a tiny message that asks the motherboard to start.",
    words: [["Header", "A small group of pins on the motherboard."], ["Front panel", "The buttons, lights and sockets on the front of the case."], ["LED", "A tiny light."]] },

  { id: "cards", model: "cards", name: "Add-on cards", nick: "The extra skills",
    like: "Learning a new skill. An add-on card gives the computer something it could not do before.",
    does: "A Wi-Fi card lets the computer join the internet without a cable. A sound card gives better sockets for headphones, speakers and microphones.",
    where: "In the short spare slots on the motherboard, below the graphics card. One end of the card shows at the back of the case.",
    plugs: "Just the slot. A Wi-Fi card also has two little antennas that screw on from outside.",
    choose: "Any motherboard with a free slot can take one. Many motherboards already have Wi-Fi and sound built in, so check before you buy.",
    careful: "Take out the small metal cover at the back of the case first, so the card's end has somewhere to go.",
    fact: "Wi-Fi sends information through the air using radio waves, the same kind of waves a radio uses for music.",
    words: [["Antenna", "A small stick that sends and catches radio waves."], ["Wi-Fi", "A way to join the internet without a cable."], ["Bluetooth", "A way to join nearby things, like headphones, without a cable."]] },

  { id: "monitor", model: "monitor", name: "Monitor", nick: "The window",
    like: "A window. It lets you see what the computer is doing inside.",
    does: "It shows the pictures that the graphics card makes. It is not part of the computer itself. It is a separate thing that the computer talks to.",
    where: "On the desk, next to the case.",
    plugs: "One cable, called HDMI or DisplayPort, goes from the monitor to the back of the computer. The monitor also needs its own power cable to the wall.",
    choose: "If the computer has a graphics card, plug the monitor into the card. If it has no card, plug it into the motherboard, and that only works when the processor has built-in graphics.",
    careful: "A black screen that says \"No signal\" usually means the cable is in the wrong socket. Check that first, before anything else.",
    fact: "A normal screen is made of more than two million tiny dots, and each one can change colour many times a second.",
    words: [["HDMI", "A common cable for sending pictures and sound to a screen."], ["Signal", "The message that carries the picture."], ["Resolution", "How many dots the picture is made of."]] },
];
