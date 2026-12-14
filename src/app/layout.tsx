import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pennywise — Personal finance, made simple",
  description:
    "Track income and expenses, see where your money goes, and stay on top of your budget.",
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
