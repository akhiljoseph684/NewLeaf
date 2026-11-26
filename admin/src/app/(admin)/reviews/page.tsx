'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Star, ShieldCheck, ExternalLink, Save, Loader2, CheckCircle2 } from 'lucide-react';

export default function ReviewsAdminPage() {
  const [reviewsData, setReviewsData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await api.get('/reviews');
        if (res.data?.success) {
          setReviewsData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load reviews data', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-serif font-bold text-[#1D3124]">Google Places & Reviews Status</h1>
        <p className="text-xs text-[#6B5E4F] mt-0.5">
          Live stream status of authentic client feedback from Google Business Profile.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE3D2] p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D2]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Star className="w-5 h-5 fill-amber-500" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-base text-[#1D3124]">
                Google Places API Integration
              </h2>
              <span className="text-xs text-[#8A7B6A]">
                Business Profile: New Leaf Interiors, Nazareth, Kochi
              </span>
            </div>
          </div>

          <a
            href="https://maps.google.com/?q=14/1284,+Augustus+Cyril+Line,+Nazareth,+Kochi,+Kerala+682002"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5C9B3] text-xs font-semibold text-[#1D3124] hover:bg-[#F8F5EF]"
          >
            <span>Open in Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {loading ? (
          <div className="py-12 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#1D3124]" />
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2]">
                <span className="text-[10px] uppercase font-bold text-[#8A7B6A] block">Overall Rating</span>
                <span className="font-serif text-2xl font-bold text-[#1D3124] mt-1 block">
                  {reviewsData?.rating ? `${reviewsData.rating.toFixed(1)} / 5.0` : 'Unrated (New Profile)'}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2]">
                <span className="text-[10px] uppercase font-bold text-[#8A7B6A] block">Total Ratings</span>
                <span className="font-serif text-2xl font-bold text-[#1D3124] mt-1 block">
                  {reviewsData?.userRatingsTotal || 0} Reviews
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2]">
                <span className="text-[10px] uppercase font-bold text-[#8A7B6A] block">Server Cache Status</span>
                <span className="font-sans text-xs font-semibold text-emerald-700 mt-2 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 1-Hour TTL Active
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-[#4E4438] space-y-2 leading-relaxed">
              <p className="font-semibold text-[#1D3124]">API Configuration Credentials:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><code className="text-[#1D3124]">GOOGLE_PLACES_API_KEY</code>: Configured via backend environment variable.</li>
                <li><code className="text-[#1D3124]">GOOGLE_PLACE_ID</code>: Designated for official Place ID upon verification.</li>
              </ul>
              <p className="text-[11px] text-[#8A7B6A] pt-1">
                Per business integrity standards, fabricated ratings and artificial reviews are strictly prohibited.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
