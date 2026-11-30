import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "میز ایتالیایی | منوی سه رستوران",
  description: "پاستا، پیتزا، پیش‌غذا، دسر و نوشیدنی ایتالیایی را مرور کنید و با داستان و طعم هر غذا آشنا شوید.",
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
