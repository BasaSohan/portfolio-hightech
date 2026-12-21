import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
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
      "B.Tech CSE student at KMIT. Data analytics, AI/ML and full-stack engineering projects with honest evaluation.",
    url: siteUrl,
    siteName: "Sohan Basa Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sohan Basa — Data Analytics · AI/ML · Software Development",
    description:
      "B.Tech CSE student at KMIT. Data analytics, AI/ML and full-stack engineering projects with honest evaluation.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0D10",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="font-body bg-obsidian text-ivory antialiased">{children}</body>
    </html>
  );
}
