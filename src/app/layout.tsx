import type { Metadata, Viewport } from "next";
import { AppNavigation } from "@/components/app-navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "CentFlow — Keuangan pribadi",
  description: "Catatan keuangan pribadi yang sederhana dan jelas.",
};

export const viewport: Viewport = {
  themeColor: "#f4efe3",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <div className="min-h-screen md:flex">
          <AppNavigation />
          <main className="min-w-0 flex-1 px-5 pb-28 pt-8 sm:px-8 md:px-10 md:pb-10 md:pt-12">
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
