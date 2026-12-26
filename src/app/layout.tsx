import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { cookies } from "next/headers";
import { LanguageProvider } from "@/components/language";
import { LANGUAGES, type Language } from "@/lib/types";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "TestNova", template: "%s | TestNova" },
  description: "Exam preparation for UPSC CSE Prelims and Telangana Group 1 Prelims.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const saved = (await cookies()).get("testnova_lang")?.value;
  const language: Language = saved && saved in LANGUAGES ? (saved as Language) : "en";
  return (
    <html lang={language} className={`${geistSans.variable} antialiased`}>
      <body className="min-h-dvh"><LanguageProvider language={language}>{children}</LanguageProvider></body>
    </html>
  );
}
