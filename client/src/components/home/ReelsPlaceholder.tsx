'use client';

import React from 'react';
import { Instagram, Play, ArrowUpRight } from 'lucide-react';
import { useBusinessSettings } from '@/store/hooks';

export const ReelsPlaceholder: React.FC = () => {
  const { business } = useBusinessSettings();
  const instagramUrl = business?.instagram || 'https://www.instagram.com/newleaf_interiors43/';
  return (
    <section className="py-20 bg-warmIvory border-t border-borderCream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream border border-borderCream text-xs uppercase tracking-widest text-mutedTaupe font-medium mb-3">
              <Instagram className="w-3.5 h-3.5 text-terracotta" />
              <span>Behind The Scenes</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-medium text-charcoal">
              On-Site Stories & Reels
            </h3>
            <p className="text-sm text-mutedTaupe mt-1 max-w-lg font-light">
              Watch our ongoing site transformations, woodwork precision, and material selections on Instagram.
            </p>
          </div>

          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 md:mt-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cream hover:bg-borderCream/80 text-charcoal text-xs uppercase tracking-wider font-semibold border border-borderCream transition-all group"
          >
            <Instagram className="w-4 h-4 text-terracotta" />
            <span>Follow @newleaf_interiors43</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </div>

        {/* Responsive Grid with Instagram Visual Placeholders */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              title: 'Carpentry precision on BWP Marine Plywood',
              tag: 'Site Log',
            },
            {
              title: 'Blum soft-close runner installation & calibration',
              tag: 'Hardware',
            },
            {
              title: 'Warm indirect cove ceiling illumination testing',
              tag: 'Lighting',
            },
            {
              title: 'Final styling & handover walkthrough at Kakkanad',
              tag: 'Handover',
            },
          ].map((item, idx) => (
            <a
              key={idx}
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative h-64 bg-cream/80 rounded-2xl overflow-hidden border border-borderCream flex flex-col justify-between p-5 hover:border-terracotta/40 transition-all shadow-subtle hover:shadow-elevated"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded bg-white/80 text-terracotta">
                  {item.tag}
                </span>
                <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-charcoal group-hover:bg-terracotta group-hover:text-white transition-colors">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-charcoal group-hover:text-terracotta transition-colors line-clamp-2">
                  {item.title}
                </p>
                <p className="text-[11px] text-mutedTaupe mt-1">Watch on Instagram &rarr;</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

