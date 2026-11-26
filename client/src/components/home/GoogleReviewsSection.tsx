'use client';

import React from 'react';
import { GooglePlacesData } from '@/types';
import { Star, MessageSquare, ExternalLink, PenLine } from 'lucide-react';
import { useBusinessSettings } from '@/store/hooks';

interface GoogleReviewsSectionProps {
  data?: GooglePlacesData;
}

export const GoogleReviewsSection: React.FC<GoogleReviewsSectionProps> = ({ data }) => {
  const { business } = useBusinessSettings();
  const reviews = data?.reviews || [];
  const rating = data?.rating || 0;
  const userRatingsTotal = data?.userRatingsTotal || 0;
  const mapsUrl =
    data?.url ||
    business?.address?.googleMapsUrl ||
    'https://maps.google.com/?q=New+Leaf+Interiors+Kochi';
  const writeReviewUrl =
    data?.writeReviewUrl ||
    'https://search.google.com/local/writereview?placeid=ChIJNewLeafInteriorsKochi';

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
            {rating > 0 ? (
              <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-2xl bg-white border border-borderCream shadow-subtle text-charcoal">
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(rating) ? 'fill-amber-500' : 'text-stone-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-serif text-lg font-bold">{rating.toFixed(1)}</span>
                <span className="text-xs text-mutedTaupe font-light">
                  ({userRatingsTotal} Google Reviews)
                </span>
              </div>
            ) : null}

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

        {/* Reviews Cards Grid */}
        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((r, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-borderCream p-6 shadow-subtle flex flex-col justify-between space-y-4 hover:border-terracotta/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {r.authorPhotoUrl ? (
                        <img
                          src={r.authorPhotoUrl}
                          alt={r.authorName}
                          className="w-10 h-10 rounded-full object-cover border border-borderCream"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-cream text-charcoal font-bold flex items-center justify-center text-sm">
                          {r.authorName?.[0] || 'G'}
                        </div>
                      )}
                      <div>
                        <h4 className="font-serif font-bold text-sm text-charcoal">
                          {r.authorName}
                        </h4>
                        <span className="text-[11px] text-mutedTaupe font-light">
                          {r.relativeTimeDescription}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex text-amber-500 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < r.rating ? 'fill-amber-500' : 'text-stone-300'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-charcoal/90 leading-relaxed font-light line-clamp-4">
                    &ldquo;{r.text}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-borderCream/60 flex items-center gap-1.5 text-[11px] text-mutedTaupe">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Verified Google Business Review</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-w-xl mx-auto p-8 rounded-3xl bg-warmIvory border border-dashed border-borderCream text-center space-y-3">
            <MessageSquare className="w-8 h-8 text-mutedTaupe/60 mx-auto" />
            <h4 className="font-serif font-medium text-base text-charcoal">
              Authentic Google Reviews Live Sync Active
            </h4>
            <p className="text-xs text-mutedTaupe leading-relaxed font-light">
              Connect your Google Places API Key and Place ID in environment configuration to automatically stream authentic client feedback directly from Google Maps into this section.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
