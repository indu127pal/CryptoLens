import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "CryptoLens — Portfolio Tracker",
  description: "Real-time crypto & DeFi portfolio tracker with price feeds, P&L analysis, and wallet integration.",
  manifest: "/manifest.json",
  themeColor: "#06d6a0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
