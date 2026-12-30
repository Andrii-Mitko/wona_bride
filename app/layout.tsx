import { Toaster } from "react-hot-toast";
import TanStackProvider from "@/components/TanStackProvider/TanStackProvider";
import Script from "next/script";
import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import localFont from "next/font/local";
import ScrollToTop from "@/components/ScrollToTop/ScrollToTop";
import { newYearThemeScript } from "@/lib/utils/season";
import "./globals.css";

const montserrat = localFont({
  src: "./fonts/Montserrat-Variable.woff2",
  weight: "400 700",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

const zakon = localFont({
  src: "./fonts/Zakon-Bold.woff2",
  weight: "700",
  variable: "--font-heading",
  display: "swap",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://wona-bride.com.ua"),

  applicationName: "WONA Bride",

  title: "WONA Bride — весільні сукні",
  description:
    "Елегантні весільні сукні WONA Bride. Створіть свій ідеальний образ нареченої.",

  authors: [
    {
      name: "WONA Bride",
      url: "https://wona-bride.com.ua",
    },
  ],

  creator: "WONA Bride",

  publisher: "WONA Bride",

  keywords: [
    "платья",
    "сукня",
    "сукні",
    "вона",
    "WONA",
    "WONA Bride",
    "весільні сукні",
    "весільний салон",
    "купити весільну сукню",
    "весільна сукня",
    "салон наречених",
    "весільні сукні Україна",
    "сукні Бар",
    "весільні сукні Бар",
    "весільні сукні Вінницька область",
  ],

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  category: "Wedding",

  openGraph: {
    title: "WONA Bride — Твоя ідеальна сукня",
    description:
      "Елегантні весільні сукні WONA Bride. Створіть свій ідеальний образ нареченої.",
    url: "https://wona-bride.com.ua",
    siteName: "WONA Bride",
    locale: "uk_UA",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "WONA Bride",
      },
    ],
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "WONA Bride — Твоя ідеальна сукня",
    description:
      "Елегантні весільні сукні WONA Bride. Створіть свій ідеальний образ нареченої.",
    images: ["/images/og-image.jpg"],
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "WONA Bride",
  url: "https://wona-bride.com.ua",
  logo: "https://wona-bride.com.ua/images/logo.png",
  telephone: "+380966715746",
  sameAs: ["https://www.tiktok.com/@wona_bride"],
};

const bridalShopSchema = {
  "@context": "https://schema.org",
  "@type": "BridalShop",
  name: "WONA Bride",
  image: "https://wona-bride.com.ua/images/logo.png",
  url: "https://wona-bride.com.ua",
  telephone: "+380966715746",

  address: {
    "@type": "PostalAddress",
    streetAddress: "вул. Соборна, 23",
    addressLocality: "Бар",
    addressRegion: "Вінницька область",
    postalCode: "23000",
    addressCountry: "UA",
  },

  openingHours: ["Tu-Sa 09:00-17:00", "Su 09:00-14:00"],

  geo: {
    "@type": "GeoCoordinates",
    latitude: 49.0762724,
    longitude: 27.6713551,
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",

  name: "WONA Bride",

  url: "https://wona-bride.com.ua",

  description:
    "Весільний салон WONA Bride. Весільні сукні, примірка та консультації.",

  inLanguage: "uk-UA",

  publisher: {
    "@type": "Organization",
    name: "WONA Bride",
  },

  potentialAction: {
    "@type": "SearchAction",

    target: {
      "@type": "EntryPoint",
      urlTemplate:
        "https://wona-bride.com.ua/catalog?search={search_term_string}",
    },

    "query-input": "required name=search_term_string",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="uk"
      className={`${montserrat.className} ${zakon.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: newYearThemeScript }} />
      </head>
      <body>
        <TanStackProvider>
          <ScrollToTop />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 5000,
              style: {
                borderRadius: "12px",
                fontSize: "16px",
              },
            }}
          />

          <Script
            id="organization-schema"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(organizationSchema),
            }}
          />

          <Script
            id="bridalshop-schema"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(bridalShopSchema),
            }}
          />

          <Script
            id="website-schema"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(websiteSchema),
            }}
          />

          {children}
        </TanStackProvider>

        {process.env.NEXT_PUBLIC_GA_ID ? (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        ) : null}
      </body>
    </html>
  );
}
