import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "StudentHub", template: "%s | StudentHub" },
  description: "Portal informasi dan tugas mahasiswa.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}