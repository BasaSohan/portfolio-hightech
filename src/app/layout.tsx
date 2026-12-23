import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { CustomCursor } from "@/components/providers/custom-cursor";
import { KeyboardShortcuts } from "@/components/keyboard-shortcuts";
import { CodeMode } from "@/components/code-mode";
import { Haptics } from "@/components/motion/haptics";
import { ScrollEffects } from "@/components/motion/scroll-effects";
import { SectionHandOff } from "@/components/motion/section-handoff";
import { SectionRail } from "@/components/section-rail";
import { ScrollUI } from "@/components/scroll-ui";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

// College Regular (Matthew Welch, free font) for the hero name on the home page.
const college = localFont({
  src: "./fonts/college.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-college",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const siteUrl = "https://sohanbasa.github.io";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sohan Basa — Data Analytics • AI/ML • Software Development",
    template: "%s | Sohan Basa",
  },
  description:
    "Portfolio of Sohan Basa — B.Tech CSE student at KMIT building data analytics, AI/ML and full-stack software projects.",
  keywords: [
    "Sohan Basa",
    "Data Analytics",
    "Machine Learning",
    "AI Engineer",
    "Java",
    "Spring Boot",
    "Python",
    "Portfolio",
    "Hyderabad",
  ],
  authors: [{ name: "Sohan Basa", url: "https://github.com/BasaSohan" }],
  openGraph: {
    title: "Sohan Basa — Data Analytics • AI/ML • Software Development",
    description:
      "Portfolio of Sohan Basa — B.Tech CSE student at KMIT building data analytics, AI/ML and full-stack software projects.",
    url: siteUrl,
    siteName: "Sohan Basa Portfolio",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sohan Basa — Data Analytics • AI/ML • Software Development",
    description:
      "Portfolio of Sohan Basa — B.Tech CSE student at KMIT building data analytics, AI/ML and full-stack software projects.",
    images: ["/og-image.png"],
  }
};

export const viewport: Viewport = {
  themeColor: "#0b0b10",
  width: "device-width",
  initialScale: 1,
};

// Runs before the page paints, so a saved Focus Mode never flashes motion.
const focusModeScript = "try{if(localStorage.getItem('sb-focus')==='1')document.documentElement.dataset.focus='1'}catch(e){}";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${spaceGrotesk.variable} ${college.variable} ${plexMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <body className="font-body bg-obsidian text-ivory antialiased">
        <script dangerouslySetInnerHTML={{ __html: focusModeScript }} />
        <div className="site-grain" aria-hidden="true" />
        <ScrollUI />
        <CustomCursor />
        <KeyboardShortcuts />
        <CodeMode />
        <Haptics />
        <ScrollEffects />
        <SectionHandOff />
        <a
          href="#main-content"
          className="skip-link sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-matrix-green focus:px-4 focus:py-2 focus:text-obsidian focus:transition-all focus:duration-200"
        >
          Skip to content
        </a>
        <Nav />
        <SectionRail />
        {children}
        <Footer />
      </body>
    </html>
  );
}
