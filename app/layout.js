import { Mukta, Shrikhand, Yatra_One } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SessionWrapper from "@/components/SessionWrapper";

// Shrikhand comes from the hand-painted signs of Gujarat. Yatra One covers names
// written in Devanagari, which Shrikhand does not have.
const shrikhand = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-shrikhand" });
const yatra = Yatra_One({ weight: "400", subsets: ["devanagari"], variable: "--font-yatra", preload: false });
const mukta = Mukta({ weight: ["400", "600", "800"], subsets: ["latin"], variable: "--font-mukta" });

const title = "Get Me A Chai: let people buy you a chai";
const description =
  "Make a page where people who like your work can buy you a chai, ₹10 a glass. A demo that runs on Razorpay test mode.";

export const metadata = {
  title: { default: title, template: "%s | Get Me A Chai" },
  description,
  openGraph: { title, description, siteName: "Get Me A Chai", type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#ffc91f" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${shrikhand.variable} ${yatra.variable} ${mukta.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#content" className="btn absolute top-2 left-2 z-50 not-focus:sr-only">Skip to content</a>
        <SessionWrapper>
          <Navbar />
          <main id="content" className="flex flex-1 flex-col">{children}</main>
          <Footer />
        </SessionWrapper>
      </body>
    </html>
  );
}
