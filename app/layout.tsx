import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Playground — Font Pairing",
  description: "Pick a heading font, get body pairings, and preview them on a real page.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        {/* UI fonts for the app chrome; preview fonts load on demand via loadFont */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Instrument+Serif&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
