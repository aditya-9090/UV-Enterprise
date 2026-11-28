import { Geist, Geist_Mono } from "next/font/google";
import "../styles/globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Head from "next/head";
import FloatingContact from "@/components/FloatingContact";
import { SiteSettingsProvider } from "@/lib/siteSettingsContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function App({ Component, pageProps }) {
  return (
    <SiteSettingsProvider>
      <div className={`${geistSans.variable} ${geistMono.variable} font-sans min-h-screen flex flex-col bg-white text-slate-900`}>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
        
        {/* Persistent Responsive Navbar */}
        <Navbar />
        
        {/* Page Content with top padding offset for sticky Navbar */}
        <main className="flex-grow flex flex-col pt-20">
          <Component {...pageProps} />
        </main>
        
        {/* Persistent Responsive Footer */}
        <Footer />

        {/* Floating Call & WhatsApp Widget */}
        <FloatingContact />
      </div>
    </SiteSettingsProvider>
  );
}
