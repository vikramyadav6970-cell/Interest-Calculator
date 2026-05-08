import type { Metadata, Viewport } from "next";
import { Noto_Sans } from "next/font/google";
import "./globals.css";

const notoSans = Noto_Sans({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans",
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Byaj Calculator - ब्याज कैलकुलेटर | Compound Interest",
  description: "A fast, secure, and fully client-side compound interest calculator with daily accuracy. चक्रवृद्धि ब्याज की गणना करने के लिए एक सटीक और तेज़ टूल। Generate and download PDF reports instantly.",
  keywords: ["Byaj Calculator", "ब्याज कैलकुलेटर", "Compound Interest", "Interest Calculator", "चक्रवृद्धि ब्याज", "Finance", "PDF Report"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${notoSans.className} antialiased bg-gray-50 text-gray-900`}>
        {children}
      </body>
    </html>
  );
}
