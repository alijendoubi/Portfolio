import type { Metadata } from "next";
import { JetBrains_Mono, Inter } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ali Jendoubi — Full-Stack Developer & Automation Engineer",
  description:
    "I build automation systems that save businesses 15-20 hours/week. n8n, React, Node.js, Claude API.",
  openGraph: {
    title: "Ali Jendoubi — Full-Stack Developer & Automation Engineer",
    description:
      "I build automation systems that save businesses 15-20 hours/week.",
    url: "https://alijendoubi.vercel.app",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jetbrains.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
