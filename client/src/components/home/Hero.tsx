import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/constants';

export const Hero: React.FC = () => {
  return (
    <section className="relative min-h-[90vh] flex items-center pt-24 pb-16 bg-warmIvory overflow-hidden">
      {/* Background Subtle Gradient & Accents */}
      <div className="absolute inset-0 bg-gradient-to-b from-cream/40 via-transparent to-warmIvory pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Editorial Content Column */}
          <div className="lg:col-span-6 space-y-6 lg:pr-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream border border-borderCream text-xs uppercase tracking-[0.25em] text-terracotta font-medium">
              <span>Bespoke Interior Studio &bull; Kochi</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-charcoal tracking-tight leading-[1.15]">
              Spaces Designed Around Your Life.
            </h1>

            <p className="text-base sm:text-lg text-mutedTaupe leading-relaxed max-w-xl font-normal">
              Thoughtfully designed interiors that bring together comfort,
              functionality and timeless aesthetics. Crafted with passion in Kochi,
              Kerala.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                href="/projects"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-charcoal hover:bg-darkBrown text-white text-xs uppercase tracking-widest font-semibold rounded-full shadow-subtle hover:shadow-elevated transition-all group"
              >
                <span>Explore Portfolio</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <a
                href={BUSINESS_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-cream hover:bg-borderCream/60 text-charcoal text-xs uppercase tracking-widest font-semibold rounded-full border border-borderCream transition-all"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Quick Consultation</span>
              </a>
            </div>

            {/* Quick Context Highlights */}
            <div className="pt-8 border-t border-borderCream/80 grid grid-cols-3 gap-4 text-left">
              <div>
                <p className="font-serif text-2xl font-semibold text-charcoal">100%</p>
                <p className="text-xs text-mutedTaupe uppercase tracking-wider mt-0.5">
                  Customized
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-charcoal">BWP 710</p>
                <p className="text-xs text-mutedTaupe uppercase tracking-wider mt-0.5">
                  Marine Ply
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-charcoal">Turnkey</p>
                <p className="text-xs text-mutedTaupe uppercase tracking-wider mt-0.5">
                  Site Execution
                </p>
              </div>
            </div>
          </div>

          {/* Hero Visual Column */}
          <div className="lg:col-span-6">
            <div className="relative">
              {/* Main Architectural Hero Image */}
              <div className="relative h-[440px] sm:h-[540px] rounded-2xl overflow-hidden shadow-elevated border border-borderCream">
                <Image
                  src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"
                  alt="New Leaf Interiors luxury living space design in Kochi"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <span className="text-xs uppercase tracking-[0.2em] text-cream/90 font-medium">
                    Featured Project
                  </span>
                  <p className="font-serif text-xl sm:text-2xl font-medium mt-1">
                    Rahul Thomas Residence &bull; Kakkanad
                  </p>
                </div>
              </div>

              {/* Offset Accent Card */}
              <div className="hidden sm:block absolute -bottom-6 -left-6 bg-white/95 backdrop-blur-md p-5 rounded-xl shadow-elevated border border-borderCream max-w-xs">
                <p className="text-xs uppercase tracking-wider text-terracotta font-semibold">
                  Architectural Precision
                </p>
                <p className="text-xs text-charcoal mt-1 leading-snug">
                  Ergonomic layouts, tailored lighting, and handcrafted cabinetry for
                  modern lifestyles.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

