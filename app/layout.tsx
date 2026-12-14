import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaRegister from "./pwa-register";

export const metadata: Metadata = {
  title: {
    default: "Habit OS 2.0",
    template: "%s | Habit OS 2.0"
  },
  description: "A calmer, smarter personal operating system for students.",
  applicationName: "Habit OS 2.0",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/habit-os-192.png",
    shortcut: "/icons/habit-os-192.png",
    apple: "/icons/habit-os-192.png"
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Habit OS"
  }
};

export const viewport: Viewport = {
  themeColor: "#10131c",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
