import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scene Engine — AI cinematic 3D web builder",
  description:
    "Prompt-to-interactive 3D scene engine. Doodle motion brushes, scroll-driven cinematics, alive primitives.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
