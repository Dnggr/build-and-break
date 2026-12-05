import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Geist } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const display = Chakra_Petch({ variable: "--font-chakra", weight: ["500", "600", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Build & Break — learn PC building in 3D",
  description: "Build a PC in 3D, press the power button, and see if it boots or blows up. Then fix broken PCs, laptops and printers.",
};

export const viewport: Viewport = { themeColor: "#0a1712", width: "device-width", initialScale: 1 };

// Applies the saved theme before the first paint, so there is no flash of the wrong colours.
// Also marks weak devices as "lite", which switches off the costly page effects (see globals.css).
const THEME_SCRIPT = `try{var d=JSON.parse(localStorage.getItem("build-and-break")),t=d.version>=2&&d.state.theme;if(t)document.documentElement.dataset.theme=t}catch(e){}try{var n=navigator;if((n.deviceMemory||8)<=3||(n.hardwareConcurrency||8)<=4)document.documentElement.classList.add("lite")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="pcb" suppressHydrationWarning className={`${geist.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <div className="cursor-glow" />
        <Nav />
        {children}
      </body>
    </html>
  );
}
