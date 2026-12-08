import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import Script from "next/script";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./aos.css";
import "./globals.css";
import { GTM_ID, SITE_URL } from "@/data/site";
import { fetchPublicBootstrap } from "@/lib/public-api";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FloatingActions from "@/components/FloatingActions";
import AOSInitializer from "@/components/AOSInitializer";
import FirstLoadIntro from "@/components/FirstLoadIntro";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Hotel Ramodhya | Ram Path, Ayodhya",
    template: "%s",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings } = await fetchPublicBootstrap();

  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${dmSans.variable}`}
    >
      <body>
        <FirstLoadIntro />
        {GTM_ID ? (
          <>
            <Script id="gtm-loader" strategy="afterInteractive">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
            </Script>
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
                title="Google Tag Manager"
              />
            </noscript>
          </>
        ) : null}

        <div id="page" className="mypage">
          <SiteHeader settings={settings} />
          {children}
          <SiteFooter settings={settings} />
          <FloatingActions
            whatsappUrl={settings.whatsappUrl}
            hotelName={settings.name}
          />
          <AOSInitializer />
        </div>
      </body>
    </html>
  );
}
