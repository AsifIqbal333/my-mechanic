import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { cn } from "@/lib/utils";
import Script from "next/script";

const openSans = Open_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "My Mechanic: Auto Repair by Top-Rated Mobile Car Mechanic",
  description:
    "The most trusted mobile car repair service. Get an instant quote. All makes & models. 1 Year/12K mile warranty. No worries. No hassle. No over-charging. Available 7 days a week.",
  icons: {
    icon: "/images/favicon.png", // /public path
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Google Tag Manager Script */}
        <Script id="gtm-script" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-5LCVHQDM');
          `}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-17031897002"
          strategy="afterInteractive"
        />
        <Script id="google-ads-config" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-17031897002');
          `}
        </Script>

        {/* Link to your manifest file */}
        <link rel="manifest" href="/manifest.json" />

        {/* PWA meta tags */}
        <meta name="theme-color" content="#ffffff" />

        {/* Apple-specific PWA settings */}
        <link rel="apple-touch-icon" href="/icons/logo.png" />
      </head>
      <body className={cn("min-h-[93vh] flex flex-col", openSans.className)}>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5LCVHQDM"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          ></iframe>
        </noscript>
        {/* End Google Tag Manager (noscript) */}

        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
