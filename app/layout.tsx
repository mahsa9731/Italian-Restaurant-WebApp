import type { Metadata } from "next";
import "@fontsource-variable/estedad";
import "./globals.css";

export const metadata: Metadata = {
  title: "میز ایتالیایی | منوی سه رستوران",
  description: "پاستاهای سه رستوران ایتالیایی را ببینید و تاپینگ‌های دلخواهتان را انتخاب کنید.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
