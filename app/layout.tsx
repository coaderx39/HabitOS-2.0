import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Habit OS — Make today count",
  description: "A calmer, smarter personal operating system for students.",
  applicationName: "Habit OS",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Habit OS" }
};

export const viewport: Viewport = {
  themeColor: "#10131c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
