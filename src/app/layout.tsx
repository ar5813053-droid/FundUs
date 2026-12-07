import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FundUs — Global Crowdfunding",
    template: "%s | FundUs",
  },
  description:
    "FundUs is an Global crowdfunding platform with 0% platform commission. Campaigns are manually reviewed before going public.",
  keywords: ["crowdfunding", "fundraising", "global", "medical crowdfunding", "FundUs"],
  openGraph: {
    title: "FundUs — Global Crowdfunding",
    description:
      "Raise and give with transparency. 0% platform commission. Manual verification before campaigns go public.",
    siteName: "FundUs",
    locale: "en",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
