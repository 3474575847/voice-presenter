import type { Metadata } from "next";
import { PresentationLoader } from "@/components/shared/PresentationLoader";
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
      <body>
        <PresentationLoader />
        {children}
      </body>
    </html>
  );
}
