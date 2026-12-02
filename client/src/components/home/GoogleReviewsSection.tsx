'use client';

import React from 'react';
import { GooglePlacesData } from '@/types';
import { Star, ExternalLink, PenLine } from 'lucide-react';
import { useBusinessSettings } from '@/store/hooks';

interface GoogleReviewsSectionProps {
  data?: GooglePlacesData;
}

export const GoogleReviewsSection: React.FC<GoogleReviewsSectionProps> = ({ data }) => {
  const { business } = useBusinessSettings();
  const mapsUrl = 
    business?.address?.googleMapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=New+Leaf+Interiors+Kochi';
  const writeReviewUrl =
    business?.address?.writeReviewUrl ||
    'https://search.google.com/local/writereview?placeid=ChIJayPa1MVtCDsRO6WrID2rlY0';

  return (
    <section className="py-24 bg-cream/40 border-t border-borderCream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-borderCream text-xs uppercase tracking-widest text-mutedTaupe font-medium mb-4 shadow-xs">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>Google Reviews & Verification</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal mb-4">
            Client Stories & Experience
          </h2>

          <p className="text-sm text-mutedTaupe leading-relaxed font-light">
            Genuine ratings and transparent reviews from homeowners across Kochi, Kerala. In compliance with verified client policy, all ratings originate directly from Google Business Profile.
          </p>

          {/* Rating Summary Pill & Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={writeReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-terracotta hover:bg-[#914624] text-white text-xs uppercase tracking-wider font-semibold shadow-subtle transition-all"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Write a Review on Google</span>
            </a>

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-borderCream/60 text-charcoal text-xs uppercase tracking-wider font-semibold border border-borderCream shadow-subtle transition-all"
            >
              <span>View Google Business Profile</span>
              <ExternalLink className="w-3.5 h-3.5 text-terracotta" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
