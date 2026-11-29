import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const title = "lummo: a free productivity app for Windows and Linux";
const description =
  "A free productivity app for Windows and Linux. Open apps and files, change settings, convert units and currencies and reuse what you copied, all from one hotkey.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: "lummo",
  keywords: [
    "productivity app",
    "Windows productivity app",
    "Linux productivity app",
    "keyboard shortcuts",
    "file search",
    "clipboard history",
    "unit converter",
    "currency converter",
    "Caps Lock indicator",
    "elementary OS",
  ],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "lummo", type: "website" },
  twitter: { card: "summary", title, description },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased motion-safe:scroll-smooth`}>
      <body className="flex min-h-full flex-col">{children}</body>
      <Script
        src="https://cloud.umami.is/script.js"
        data-website-id="1b20c271-964f-484e-95a5-4ef4b9dd1510"
      />
    </html>
  );
}
