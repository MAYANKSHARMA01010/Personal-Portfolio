import { Fredoka, Geist, Geist_Mono, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const body = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Space_Grotesk({ variable: "--font-display", subsets: ["latin"] });
const rounded = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"], weight: ["500", "700"] });

export const metadata = {
  title: { default: "Mayank Sharma | Software Developer", template: "%s | Mayank Sharma" },
  description: "Mayank Sharma’s portfolio of software engineering, applied AI, research, and open-source work.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${mono.variable} ${display.variable} ${rounded.variable} ${jetbrains.variable}`}
    >
      <body suppressHydrationWarning className="bg-black text-white antialiased">
        <a
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-cyan-400 focus:px-3 focus:py-2 focus:font-semibold focus:text-black"
          href="#main-content"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
