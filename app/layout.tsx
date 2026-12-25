import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { AppProvider } from "@/lib/app-context";
import { COOKIE } from "@/lib/config";
import type { Currency, Locale } from "@/lib/types";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Impala Insights", template: "%s · Impala Insights" },
  description: "Indicative price, rent and risk analysis for homes listed by Impala Real Estate in Abu Dhabi and Dubai.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#fdfaf3" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const locale: Locale = jar.get(COOKIE.locale)?.value === "ar" ? "ar" : "en";
  const currency: Currency = jar.get(COOKIE.currency)?.value === "USD" ? "USD" : "AED";
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <body>
        <AppProvider locale={locale} currency={currency}>{children}</AppProvider>
      </body>
    </html>
  );
}
