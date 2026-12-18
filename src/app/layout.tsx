import type { Metadata } from "next";
import { Roboto, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-roboto",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: "Trimly — Book local selfcare services",
  description:
    "Discover top-rated salons, barbers, medspas, wellness studios and beauty experts trusted by millions worldwide",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${roboto.variable} ${cormorant.variable}`}
    >
      <body className={`${roboto.className} font-sans antialiased`}>
        <Toaster position="top-center" />
        {children}
        footer test
      </body>
    </html>
  );
}
