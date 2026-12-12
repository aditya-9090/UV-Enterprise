import { Geist, Geist_Mono } from "next/font/google";
import { useRouter } from "next/router";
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

const ADMIN_ROUTES = ["/admin", "/add-product", "/inquiries", "/site-settings"];

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const isAdminRoute = ADMIN_ROUTES.includes(router.pathname);

  return (
    <SiteSettingsProvider>
      <div className={`${geistSans.variable} ${geistMono.variable} font-sans min-h-screen flex flex-col bg-white text-neutral-900`}>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" href="/brm-power-logo.jpg" />
        </Head>

        {isAdminRoute ? (
          <Component {...pageProps} />
        ) : (
          <>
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
          </>
        )}
      </div>
    </SiteSettingsProvider>
  );
}
