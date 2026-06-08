import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "ReqAlign — Requirements Intelligence for Sprint Grooming",
  description:
    "ReqAlign bridges global Product Owners and regional POCs with a dynamic LLM interviewer that extracts precise technical requirements before Sprint Grooming.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white font-sans text-zinc-900 antialiased">
        {children}
      </body>
    </html>
  );
}
