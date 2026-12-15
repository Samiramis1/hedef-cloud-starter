import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "HEDEF — Öğrenci gelişim platformu",
  description: "YKS ve LGS hazırlık sürecini tek yerde takip et."
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="tr"><body>{children}</body></html>;
}
