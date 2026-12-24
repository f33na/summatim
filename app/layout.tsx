import { ThemeScript } from "@summatim/ui";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["cyrillic", "latin"],
  style: ["normal", "italic"],
});

const title = "Summatim — резюме и задачи из текста встречи";
const description = "Вставьте текст встречи и получите краткое резюме и список задач с исполнителями и сроками.";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "Summatim",
  openGraph: { title, description, siteName: "Summatim", locale: "ru_RU", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#a9c8ee" },
    { media: "(prefers-color-scheme: dark)", color: "#05070c" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" suppressHydrationWarning className={inter.variable}>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
