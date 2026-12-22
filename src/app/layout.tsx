import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { CustomCursor } from "@/components/providers/custom-cursor";
import { KeyboardShortcuts } from "@/components/keyboard-shortcuts";
import { CodeMode } from "@/components/code-mode";
import { Haptics } from "@/components/motion/haptics";
import { ScrollEffects } from "@/components/motion/scroll-effects";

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

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const siteUrl = "https://sohanbasa.github.io";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sohan Basa — Data Analytics · AI/ML · Software Development",
    template: "%s | Sohan Basa",
  },
  description:
    "Portfolio of Sohan Basa — B.Tech CSE student at KMIT building data analytics, AI/ML and full-stack software projects with Python, Java, Spring Boot and React.",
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
    title: "Sohan Basa — Data Analytics · AI/ML · Software Development",
    description:
      "B.Tech CSE student at KMIT. Data analytics, AI/ML and full-stack engineering projects with measured results.",
    url: siteUrl,
    siteName: "Sohan Basa Portfolio",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Sohan Basa — Data Analytics, AI/ML and Software Development",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sohan Basa — Data Analytics · AI/ML · Software Development",
    description:
      "B.Tech CSE student at KMIT. Data analytics, AI/ML and full-stack engineering projects with measured results.",
    images: ["/og-image.png"],
  }
};

export const viewport: Viewport = {
  themeColor: "#0B0D10",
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
      className={`${plexSans.variable} ${spaceGrotesk.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-body bg-obsidian text-ivory antialiased">
        <script dangerouslySetInnerHTML={{ __html: focusModeScript }} />
        <CustomCursor />
        <KeyboardShortcuts />
        <CodeMode />
        <Haptics />
        <ScrollEffects />
        <a
          href="#main-content"
          className="skip-link sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-matrix-green focus:px-4 focus:py-2 focus:text-obsidian focus:transition-all focus:duration-200"
        >
          Skip to content
        </a>
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
