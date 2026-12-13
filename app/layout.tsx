import "./globals.css";
import type { ReactNode } from "react";
export const metadata = {
  title: "Muhammad Rashid · Full-stack & Shopify developer",
  description:
    "Full-stack web apps, custom Shopify themes and selected projects by Muhammad Rashid in Lahore, Pakistan.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body id="top">{children}</body>
    </html>
  );
}
