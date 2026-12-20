import type { Metadata, Viewport } from "next";
import {
  Atkinson_Hyperlegible,
  Figtree,
  Fraunces,
  Inter,
  Libre_Baskerville,
  Literata,
  Lora,
  Merriweather,
  Nunito,
  Open_Sans,
  Outfit,
  Poppins,
  Roboto,
  Source_Sans_3,
  Source_Serif_4,
  Lexend,
} from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const classic = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-classic",
});

const book = Literata({
  subsets: ["latin"],
  variable: "--font-book",
});

const modern = Outfit({
  subsets: ["latin"],
  variable: "--font-modern",
});

const human = Nunito({
  subsets: ["latin"],
  variable: "--font-human",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-poppins",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
});

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
});

const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  variable: "--font-merriweather",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
});

export const metadata: Metadata = {
  title: "TruKnowledge",
  description: "Connecting real hearts, minds and souls. Courses and Web Apps.",
  applicationName: "TruKnowledge",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "TruKnowledge",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icon", type: "image/png" },
      { url: "/pwa-icon/192", sizes: "192x192", type: "image/png" },
      { url: "/pwa-icon/512", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
    shortcut: "/pwa-icon/192",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B1020",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${figtree.variable} ${fraunces.variable} ${classic.variable} ${book.variable} ${modern.variable} ${human.variable} ${inter.variable} ${roboto.variable} ${openSans.variable} ${poppins.variable} ${sourceSans.variable} ${lexend.variable} ${atkinson.variable} ${merriweather.variable} ${sourceSerif.variable} ${lora.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
