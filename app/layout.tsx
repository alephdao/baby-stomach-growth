import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Infant Stomach Explorer | Day 1 to Month 6",
  description:
    "An interactive educational visualization of representative infant stomach growth and feeding-volume evidence from Day 1 through Month 6.",
  keywords: [
    "infant anatomy",
    "baby stomach",
    "feeding education",
    "interactive anatomy",
  ],
  openGraph: {
    title: "Infant Stomach Explorer",
    description:
      "Explore representative stomach growth across the first six months, with evidence kept in context.",
    type: "website",
    siteName: "Infant Stomach Explorer",
    images: [
      {
        url: "/og.png",
        width: 1731,
        height: 909,
        alt: "Infant Stomach Explorer — a representative educational stomach atlas from Day 1 to Month 6",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Infant Stomach Explorer",
    description:
      "A careful, interactive look at representative stomach growth from Day 1 to Month 6.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable}`}>{children}</body>
    </html>
  );
}
