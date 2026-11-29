import CapsLockShowcase from "@/components/CapsLockShowcase";
import FaqSection from "@/components/FaqSection";
import FeatureGrid from "@/components/FeatureGrid";
import KeyboardSection from "@/components/KeyboardSection";
import ShortcutsSection from "@/components/ShortcutsSection";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import WhatIsLummo from "@/components/WhatIsLummo";
import { SITE_URL } from "@/lib/site";

/** What search engines read about the app: a free utility for Windows and Linux. */
const APP_DATA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "lummo",
  url: SITE_URL,
  description:
    "A free productivity app for Windows and Linux. One hotkey opens a search bar to open apps and files, change system settings, convert units and currencies, do quick math and bring back what you copied.",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Windows 10, Windows 11, Linux",
  downloadUrl: `${SITE_URL}/download`,
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "Open apps, files and folders from the keyboard",
    "Hundreds of system commands, such as Wi-Fi, Bluetooth, dark mode and volume",
    "Unit and currency conversion",
    "Calculator",
    "Clipboard history",
    "Caps Lock indicator at the text cursor",
    "Custom aliases and hotkeys",
  ],
};

export default function Home() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-x-clip">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(APP_DATA) }} />
      <SiteHeader />
      <main className="flex flex-col">
        <WhatIsLummo />
        <FeatureGrid />
        <ShortcutsSection />
        <CapsLockShowcase />
        <KeyboardSection />
        <FaqSection />
      </main>
      <SiteFooter />
    </div>
  );
}
