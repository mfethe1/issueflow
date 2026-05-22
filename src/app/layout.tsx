import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IssueFlow — Field Issue Tracking for Construction Teams",
  description:
    "Track punch lists, warranty issues, and repairs across all your job sites. Photo-verified closure. No enterprise bloat.",
  keywords: [
    "construction",
    "punch list",
    "field issues",
    "issue tracking",
    "contractor software",
  ],
  openGraph: {
    title: "IssueFlow — Field Issue Tracking",
    description: "Photo proof. Every fix. Every time.",
    url: "https://issueflow.ai",
    siteName: "IssueFlow",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#8B3A2A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
