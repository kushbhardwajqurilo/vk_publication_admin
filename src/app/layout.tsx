import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap"
});

export const metadata: Metadata = {
  title: "VK Publications — Admin CRM",
  description: "Manage ebooks, sales analytics, and admin security for VK Publications"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <body
        className={`${poppins.className} vk-shell-bg min-h-screen text-[#f8fafc] antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
