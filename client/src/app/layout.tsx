import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingActionButtons } from "@/components/layout/FloatingActionButtons";
import ReduxProvider from "@/components/providers/ReduxProvider";
import { getServerSettings } from "@/lib/serverSettings";

export const viewport: Viewport = {
  themeColor: "#F8F5EF",
  width: "device-width",
  initialScale: 1,
};

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://newleaf-interior.in";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "New Leaf Interiors | Premium Interior Design Studio in Kochi, Kerala",
    template: "%s | New Leaf Interiors Kochi",
  },
  description:
    "New Leaf Interiors is a premier interior design studio in Kochi, Kerala founded by Manu Augustine. Specializing in modular kitchens, customized wardrobes, bespoke living spaces, and turnkey home interiors.",
  keywords: [
    "Interior designers in Kochi",
    "Interior designers in Kerala",
    "Modular kitchen Kochi",
    "Turnkey interiors Kochi",
    "Living room design Kochi",
    "New Leaf Interiors",
    "Manu Augustine interior designer",
    "Luxury villa interiors Kochi",
    "Apartment interior design Kochi",
  ],
  authors: [{ name: "Manu Augustine" }, { name: "New Leaf Interiors" }],
  creator: "New Leaf Interiors",
  publisher: "New Leaf Interiors",
  icons: {
    icon: [
      {
        url: "/icon.png",
        type: "image/png",
      },
    ],
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "New Leaf Interiors | Spaces Designed Around Your Life",
    description:
      "Thoughtfully designed interiors that bring together comfort, functionality and timeless aesthetics in Kochi, Kerala.",
    url: SITE_URL,
    siteName: "New Leaf Interiors",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "New Leaf Interiors - Kochi, Kerala",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getServerSettings();

  const businessName = settings?.businessName || "New Leaf Interiors";
  const founderName = settings?.founderName || "Manu Augustine";
  const phone = settings?.phoneNumber || settings?.phone || "+91 95448 10427";
  const cleanPhone = phone.replace(/[^\d+]/g, "");
  const domain = settings?.domain || SITE_URL;
  const street =
    settings?.address?.street ||
    settings?.address?.line1 ||
    "14/1284, Augustus Cyril Line";
  const city = settings?.address?.city || "Kochi";
  const state = settings?.address?.state || "Kerala";
  const postalCode = settings?.address?.postalCode || "682002";
  const country = settings?.address?.country || "IN";

  const openingHoursSpec: any[] = [];
  if (settings?.businessHours) {
    const days: Array<
      | "monday"
      | "tuesday"
      | "wednesday"
      | "thursday"
      | "friday"
      | "saturday"
      | "sunday"
    > = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ];
    days.forEach((day) => {
      const schedule = settings.businessHours[day];
      if (schedule && schedule.isOpen) {
        openingHoursSpec.push({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: day.charAt(0).toUpperCase() + day.slice(1),
          opens: schedule.openingTime || "10:00 AM",
          closes: schedule.closingTime || "06:00 PM",
        });
      }
    });
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: businessName,
    founder: {
      "@type": "Person",
      name: founderName,
    },
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
    telephone: cleanPhone,
    url: domain,
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: city,
      addressRegion: state,
      postalCode: postalCode,
      addressCountry: country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "9.9312",
      longitude: "76.2673",
    },
    openingHoursSpecification:
      openingHoursSpec.length > 0
        ? openingHoursSpec
        : [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
              ],
              opens: "10:00",
              closes: "18:00",
            },
          ],
    priceRange: "₹₹₹",
    sameAs: settings?.instagram
      ? [settings.instagram]
      : ["https://www.instagram.com/newleaf_interiors43/"],
  };

  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en">
      <head>
        {gaId && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            />
            <script
              id="google-analytics"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gaId}', {
                    page_path: window.location.pathname,
                  });
                `,
              }}
            />
          </>
        )}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col bg-warmIvory text-charcoal selection:bg-terracotta selection:text-white">
        <ReduxProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingActionButtons />
        </ReduxProvider>
      </body>
    </html>
  );
}
