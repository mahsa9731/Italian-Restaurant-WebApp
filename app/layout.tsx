import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "میز ایتالیایی | منوی سه رستوران",
  description: "پاستاهای سه رستوران ایتالیایی را ببینید و تاپینگ‌های دلخواهتان را انتخاب کنید.",
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
