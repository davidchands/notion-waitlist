import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "components/Navbar";
import Footer from "components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "WaitlistForm: Turn your Notion database into a waitlist form",
  description:
    "Connect your Notion workspace, pick a database, and publish a shareable waitlist form in minutes. Every submission lands in Notion automatically.",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Navbar/>
        {children}
        <Footer />
      </body>
    </html>
  );
}
