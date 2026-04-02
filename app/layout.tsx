import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Discover Nearby — Find what you'll love",
  description:
    "Answer a quick quiz and get personalized recommendations for things to do, eat, and explore near you.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
