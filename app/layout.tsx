import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "@fontsource-variable/instrument-sans/index.css";
import "@fontsource/libre-caslon-text/400-italic.css";
import "./globals.css";
import World from "@/components/World";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhyToggle from "@/components/WhyToggle";

export const metadata: Metadata = {
  title: { default: "Dalia Renwick, speaker on finding a way without a map", template: "%s | Dalia Renwick" },
  description: "Keynotes for teams whose plan has stopped matching the ground. See open dates and a full price before you write to anyone. Concept project by SaifurHub.",
  robots: { index: false, follow: true },
};
export const viewport: Viewport = { themeColor: "#F4F6F1", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <World />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <WhyToggle />
      </body>
    </html>
  );
}
