import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "eCompany CRM",
  description: "CRM operacional para agências de e-commerce e marketing digital.",
  icons: {
    icon: "/favicon.svg"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
