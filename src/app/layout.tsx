import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./styles.css";

export const metadata: Metadata = {
  title: "TagBack | Give lost things a way back",
  description: "Printable QR return tags that let finders message you without seeing your contact details.",
  icons: { icon: "/tagback-icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={GeistSans.variable}><body>{children}</body></html>;
}
