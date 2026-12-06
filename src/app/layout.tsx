import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "FundUs",
    template: "%s | FundUs",
  },
  description:
    "FundUs is an India-focused crowdfunding platform. Campaigns for causes that matter, with 0% platform commission.",
  keywords: [
    "crowdfunding",
    "India",
    "fundraising",
    "campaigns",
    "FundUs",
  ],
  authors: [{ name: "FundUs" }],
  openGraph: {
    title: "FundUs",
    description:
      "India-focused crowdfunding platform with 0% platform commission.",
    siteName: "FundUs",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
