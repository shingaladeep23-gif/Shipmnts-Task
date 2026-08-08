import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WhatsApp Business — customer metadata & catalogue variants",
  description:
    "Clickable mock-up of two proposed WhatsApp Business features: structured customer metadata on the contact profile, and catalogue product variants.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
