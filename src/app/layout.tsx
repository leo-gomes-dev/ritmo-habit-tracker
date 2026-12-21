import type { Metadata, Viewport } from "next";
import { Nunito, Plus_Jakarta_Sans } from "next/font/google";
import PwaRegistrar from "@/components/pwa-registrar";
import "./globals.css";

const BASE_PATH = process.env.NODE_ENV === "production" ? "/ritmo-habit-tracker" : "";
const headingFont = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-plus-jakarta", display: "swap" });
const bodyFont = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });

export const metadata: Metadata = {
  title: "Ritmo — sua rotina de treinos",
  description: "Acompanhe treinos, movimento e bem-estar no seu ritmo.",
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  icons: {
    icon: `${BASE_PATH}/icons/icon-192x192.png`,
    apple: `${BASE_PATH}/icons/apple-touch-icon.png`,
  },
  appleWebApp: {
    capable: true,
    title: "Ritmo",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#7C5DFA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <body>
        {children}
        <PwaRegistrar />
      </body>
    </html>
  );
}
