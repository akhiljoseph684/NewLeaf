import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingActionButtons } from '@/components/layout/FloatingActionButtons';
import { BUSINESS_INFO } from '@/lib/constants';

export const viewport: Viewport = {
  themeColor: '#F8F5EF',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS_INFO.domain),
  title: {
    default: 'New Leaf Interiors | Premium Interior Design Studio in Kochi, Kerala',
    template: '%s | New Leaf Interiors Kochi',
  },
  description:
    'New Leaf Interiors is a premier interior design studio in Kochi, Kerala founded by Manu Augustine. Specializing in modular kitchens, customized wardrobes, bespoke living spaces, and turnkey home interiors.',
  keywords: [
    'Interior designers in Kochi',
    'Interior designers in Kerala',
    'Modular kitchen Kochi',
    'Turnkey interiors Kochi',
    'Living room design Kochi',
    'New Leaf Interiors',
    'Manu Augustine interior designer',
    'Luxury villa interiors Kochi',
    'Apartment interior design Kochi',
  ],
  authors: [{ name: 'Manu Augustine' }, { name: 'New Leaf Interiors' }],
  creator: 'New Leaf Interiors',
  publisher: 'New Leaf Interiors',
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'New Leaf Interiors | Spaces Designed Around Your Life',
    description:
      'Thoughtfully designed interiors that bring together comfort, functionality and timeless aesthetics in Kochi, Kerala.',
    url: BUSINESS_INFO.domain,
    siteName: 'New Leaf Interiors',
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
        width: 1200,
        height: 630,
        alt: 'New Leaf Interiors - Kochi, Kerala',
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'New Leaf Interiors',
    founder: {
      '@type': 'Person',
      name: 'Manu Augustine',
    },
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0',
    telephone: '+919567132445',
    url: 'https://newleaf-interior.in/',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '14/1284, Augustus Cyril Line, Nazareth',
      addressLocality: 'Kochi',
      addressRegion: 'Kerala',
      postalCode: '682002',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '9.9312',
      longitude: '76.2673',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
        ],
        opens: '10:00',
        closes: '18:00',
      },
    ],
    priceRange: '₹₹₹',
    sameAs: ['https://www.instagram.com/newleaf_interiors43/'],
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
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
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingActionButtons />
      </body>
    </html>
  );
}
