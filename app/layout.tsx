import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import MaintenanceInterceptor from "@/features/shared/components/MaintenanceInterceptor";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Bengkel Koding",
  description: "Bengkel Koding Universitas Dian Nuswantoro Semarang",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-color-mode="light" suppressHydrationWarning>
      <body className={poppins.className} suppressHydrationWarning>
        <MaintenanceInterceptor />
        {children}
      </body>
    </html>
  );
}
