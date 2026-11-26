'use client';

import React from 'react';
import { Star, MessageSquare } from 'lucide-react';
import { useBusinessSettings } from '@/store/hooks';

export const ReviewsPlaceholder: React.FC = () => {
  const { business } = useBusinessSettings();
  const mapsUrl =
    business?.address?.googleMapsUrl ||
    'https://maps.google.com/?q=New+Leaf+Interiors+Kochi';

  return (
    <section className="py-20 bg-cream/30 border-t border-borderCream">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-borderCream text-xs uppercase tracking-widest text-mutedTaupe font-medium mb-4">
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>Client Feedback & Google Reviews</span>
        </div>

        <h3 className="font-serif text-2xl sm:text-3xl font-medium text-charcoal mb-4">
          Verified Client Experiences
        </h3>

        <p className="text-sm text-mutedTaupe leading-relaxed max-w-xl mx-auto mb-8 font-light">
          We believe in genuine, unfiltered client testimonials. Verified Google Business
          reviews from our Kochi homeowners will be integrated here directly via Google API in
          Phase 2.
        </p>

        <div className="p-8 bg-warmIvory rounded-2xl border border-dashed border-borderCream/80 flex flex-col items-center justify-center">
          <MessageSquare className="w-8 h-8 text-mutedTaupe/60 mb-3" />
          <p className="text-sm font-medium text-charcoal">
            Google Reviews Integration Arriving in Phase 2
          </p>
          <p className="text-xs text-mutedTaupe mt-1">
            Have you completed a project with us? Leave us your feedback on our Google Business Profile.
          </p>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-terracotta hover:underline"
          >
            <span>View New Leaf Interiors on Google Maps</span>
          </a>
        </div>
      </div>
    </section>
  );
};
