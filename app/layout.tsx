import type { Metadata, Viewport } from "next";
import { brandLogo, brandName, restaurantName } from "@/lib/brand";
import "./globals.css";

const title = restaurantName + " | منوی رستوران";
const description = "پاستا، پیتزا، پیش‌غذا، دسر و نوشیدنی ایتالیایی را مرور کنید و با داستان و طعم هر غذا آشنا شوید.";

export const metadata: Metadata = {
  metadataBase: new URL("https://miz-italiai-pasta.stillmockingbird3.chatgpt.site"),
  applicationName: brandName,
  title,
  description,
  openGraph: {
    title,
    description,
    siteName: brandName,
    locale: "fa_IR",
    type: "website",
    images: [{ url: brandLogo.src, width: brandLogo.width, height: brandLogo.height, alt: restaurantName }],
  },
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
