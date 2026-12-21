import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Ritmo â€” hábitos que ficam", description: "Acompanhe seus hábitos, celebre sequências e construa uma rotina leve." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }
