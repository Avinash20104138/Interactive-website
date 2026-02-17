import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SmoothScroll from "./components/SmoothScroll";
import SoundSystem from "./components/SoundSystem";
import CustomCursor from "./components/CustomCursor";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Avi Innovation - Building the Future On-Chain",
  description: "A modern interactive brand website showcasing innovative Web3 solutions and decentralized technology.",
  keywords: ["Web3", "Blockchain", "DeFi", "NFT", "Cryptocurrency"],
  authors: [{ name: "Avi Innovation" }],
  openGraph: {
    title: "Avi Innovation - Building the Future On-Chain",
    description: "Innovative Web3 solutions and decentralized technology",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#d8dfe7] text-white`}
        style={{ cursor: 'none' }}
      >
        <CustomCursor />
        <main>{children}</main>
        <SoundSystem autoPlay={false} ambientVolume={0.15} />
      </body>
    </html>
  );
}
