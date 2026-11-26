'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useBusinessSettings } from '@/store/hooks';

export const AboutPreview: React.FC = () => {
  const { business } = useBusinessSettings();

  const founderName = business?.founderName || 'Manu Augustine';
  const businessName = business?.businessName || 'New Leaf Interiors';
  const city = business?.address?.city || 'Kochi';
  const state = business?.address?.state || 'Kerala';
  const street = business?.address?.street || business?.address?.line1 || '14/1284, Augustus Cyril Line';
  const postalCode = business?.address?.postalCode || '682002';

  const locationBadge = [city, state].filter(Boolean).join(' \u2022 ');
  const addressLine = [street, city, postalCode].filter(Boolean).join(', ');

  return (
    <section className="py-24 bg-warmIvory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Editorial Visual Composition */}
          <div className="lg:col-span-6 relative">
            <div className="relative h-[480px] sm:h-[540px] rounded-2xl overflow-hidden shadow-elevated border border-borderCream">
              <Image
                src="/images/about.jpeg"
                alt={`Architectural interior craftsmanship at ${businessName}`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/50 via-transparent to-transparent" />
            </div>

            {/* Overlapping Detail Badge */}
            <div className="absolute -bottom-6 right-4 sm:-right-6 bg-cream p-6 rounded-2xl shadow-elevated border border-borderCream max-w-xs">
              <p className="text-xs uppercase tracking-widest text-mutedTaupe font-medium">
                Design Studio
              </p>
              <p className="font-serif text-xl font-medium text-charcoal mt-1">
                {locationBadge}
              </p>
              <p className="text-xs text-mutedTaupe mt-1.5 leading-relaxed">
                {addressLine}
              </p>
            </div>
          </div>

          {/* Editorial Content */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-block px-3.5 py-1 rounded-full bg-terracotta/10 text-terracotta text-xs uppercase tracking-[0.25em] font-medium border border-terracotta/20">
              About The Practice
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-charcoal tracking-tight leading-[1.2]">
              A studio dedicated to calm, purposeful interiors.
            </h2>

            <p className="text-base text-mutedTaupe leading-relaxed">
              Founded by <strong>{founderName}</strong> in {city}, {businessName}
              {' '}was born from a belief that homes should be deeply personal, calming, and built to
              endure. We avoid fleeting trends in favor of warm material palettes, durable
              carpentry, and purposeful ergonomics.
            </p>

            <div className="space-y-3 pt-2">
              {[
                'Every project is customized to the homeowner\u2019s exact daily rituals',
                'Marine-grade boiling water proof plywood for tropical resistance',
                `Direct design leadership and site supervision by ${founderName}`,
                'Collaborative milestone reviews with zero hidden surprises',
              ].map((point, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
                  <span className="text-sm text-charcoal/90">{point}</span>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-charcoal hover:bg-darkBrown text-white text-xs uppercase tracking-widest font-semibold rounded-full shadow-subtle hover:shadow-elevated transition-all group"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
