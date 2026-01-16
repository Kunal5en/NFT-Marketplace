import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Providers from "@/components/providers/Providers";

export const metadata: Metadata = {
  title: "NFT Marketplace | Premium Digital Art Platform",
  description:
    "Discover, collect, and trade extraordinary NFTs on the premier decentralized marketplace. Explore digital art from world-class creators.",
  keywords: [
    "NFT",
    "marketplace",
    "digital art",
    "blockchain",
    "crypto",
    "collectibles",
  ],
  openGraph: {
    title: "NFT Marketplace | Premium Digital Art Platform",
    description: "Discover, collect, and trade extraordinary NFTs",
    type: "website",
  },
};

import { Toaster } from "react-hot-toast";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800;900&family=Poppins:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#1a0b2e",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "1rem",
              backdropFilter: "blur(10px)",
            },
          }}
        />
        <Providers>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
