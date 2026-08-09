import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Voice Presenter",
  description: "AI voice-driven presentation system with presenter HUD",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
