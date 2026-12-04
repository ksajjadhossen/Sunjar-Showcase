import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const editorial = localFont({
  src: [
    { path: "./fonts/cormorant-garamond.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/cormorant-garamond-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-editorial",
  adjustFontFallback: "Times New Roman",
  display: "swap",
});

const interfaceFont = localFont({
  src: "./fonts/dm-sans.woff2",
  weight: "100 1000",
  variable: "--font-interface",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Agrumea Farm | The Sicilian Pantry",
  description: "Move through the flavours of Sicily in Agrumea Farm’s floating pantry of marmalades, pestos and artisan preserves.",
};

export const viewport: Viewport = {
  themeColor: "#f6eddf",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${editorial.variable} ${interfaceFont.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
