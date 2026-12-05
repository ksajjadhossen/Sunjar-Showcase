import type { Metadata, Viewport } from "next";
import JarTransition from "@/components/JarTransition";
import "./globals.css";

export const metadata: Metadata = {
  title: "SUNJAR SHOWCASE",
  description: "An interactive showcase of floating artisan jar photographs.",
};

export const viewport: Viewport = {
  themeColor: "#F5EFE6",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <body><JarTransition>{children}</JarTransition></body>
    </html>
  );
}
