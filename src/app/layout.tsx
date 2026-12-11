import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "AeroTrace — Live Air Quality & Pollution Source Investigator",
  description:
    "Correlate live Open-Meteo pollutant telemetry with wind vectors, Python statistical analysis, and cited local advisories in regional languages.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#07080a] text-zinc-100 font-sans flex flex-col selection:bg-emerald-500/30 selection:text-emerald-100">
        {children}
      </body>
    </html>
  );
}
