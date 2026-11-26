'use client';

import React from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { useBusinessSettings } from '@/store/hooks';

export const MapEmbed: React.FC = () => {
  const { business } = useBusinessSettings();

  const fullAddress =
    business?.address?.fullAddress ||
    [
      business?.address?.street || business?.address?.line1,
      business?.address?.area,
      business?.address?.city,
      business?.address?.state,
      business?.address?.postalCode,
    ]
      .filter(Boolean)
      .join(', ') ||
    '14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002';

  const mapsUrl =
    business?.address?.googleMapsUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`;

  const iframeSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    fullAddress
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-borderCream shadow-subtle">
      <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between border-b border-borderCream bg-cream/30 gap-4">
        <div>
          <h4 className="font-serif text-lg font-medium text-charcoal flex items-center gap-2">
            <MapPin className="w-4 h-4 text-terracotta" />
            <span>Studio Location in {business?.address?.city || 'Kochi'}</span>
          </h4>
          <p className="text-xs text-mutedTaupe mt-0.5">
            {fullAddress}
          </p>
        </div>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-charcoal hover:bg-darkBrown text-white text-xs uppercase tracking-wider font-semibold rounded-full transition-colors shrink-0"
        >
          <Navigation className="w-3.5 h-3.5 text-terracotta" />
          <span>Get Directions</span>
        </a>
      </div>

      {/* Responsive interactive Google Maps Embed */}
      <div className="relative h-96 w-full bg-cream">
        <iframe
          title={`${business?.businessName || 'New Leaf Interiors'} Studio Location Map`}
          src={iframeSrc}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full grayscale hover:grayscale-0 transition-all duration-500"
        />
      </div>
    </div>
  );
};
