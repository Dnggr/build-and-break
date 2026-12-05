import type { Metadata, Viewport } from "next";
import { Geist, IBM_Plex_Mono, Inter_Tight } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const display = Inter_Tight({ variable: "--font-tight", weight: ["600", "700"], subsets: ["latin"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", weight: ["500"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Build & Break — learn PC building in 3D",
  description: "Build a PC in 3D, press the power button, and see if it boots or blows up. Then fix broken PCs, laptops and printers.",
};

export const viewport: Viewport = { themeColor: "#eceae4", width: "device-width", initialScale: 1 };

// Applies the saved theme before the first paint, so there is no flash of the wrong colours.
// Also marks weak devices as "lite", which switches off the costly page effects (see globals.css).
const THEME_SCRIPT = `try{var d=JSON.parse(localStorage.getItem("build-and-break")),t=d.version>=2&&d.state.theme;if(t)document.documentElement.dataset.theme=t}catch(e){}try{var n=navigator;if((n.deviceMemory||8)<=3||(n.hardwareConcurrency||8)<=4)document.documentElement.classList.add("lite")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="paper" suppressHydrationWarning className={`${geist.variable} ${display.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <Nav />
        {children}
      </body>
    </html>
  );
}
