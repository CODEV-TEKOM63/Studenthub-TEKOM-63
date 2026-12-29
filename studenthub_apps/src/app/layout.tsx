import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "StudentHub",
    template: "%s | StudentHub",
  },
  description: "Portal informasi dan tugas mahasiswa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-full flex flex-col font-sans antialiased bg-background text-foreground">
        {children}
        <Toaster
          position="top-right"
          expand={true}
          visibleToasts={4}
          gap={8}
          theme="light"
          toastOptions={{
            className:
              "!bg-white !text-slate-900 !border !border-slate-200 !shadow-lg !opacity-100 font-medium",
            descriptionClassName: "!text-slate-500",
          }}
        />
      </body>
    </html>
  );
}
