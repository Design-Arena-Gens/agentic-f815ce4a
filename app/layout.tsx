import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arrow Doodle Motion",
  description: "Interactive doodle-style arrow animation with flexible movement controls."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sketch antialiased">{children}</body>
    </html>
  );
}
