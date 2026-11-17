import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  Compass,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { ConsultationCta } from '@/components/home/ConsultationCta';
import { BUSINESS_INFO } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'About Us | Manu Augustine & New Leaf Interiors',
  description:
    'Learn about New Leaf Interiors, founded by Manu Augustine in Kochi, Kerala. Our interior design philosophy, sustainable craftsmanship, and client-centric approach.',
};

export default function AboutPage() {
  return (
    <div className="pt-28 pb-16 bg-warmIvory">
      {/* Hero Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 text-center">
        <span className="text-xs uppercase tracking-[0.25em] text-terracotta font-medium px-3.5 py-1.5 rounded-full bg-cream border border-borderCream inline-block mb-4">
          Our Story & Values
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-charcoal tracking-tight max-w-4xl mx-auto leading-[1.15]">
          Shaping peaceful, functional homes across Kerala.
        </h1>
        <p className="text-base sm:text-lg text-mutedTaupe max-w-2xl mx-auto mt-6 leading-relaxed font-light">
          Rooted in Kochi, New Leaf Interiors is an interior practice focused on
          clarity, craftsmanship, and spaces that stand the test of time.
        </p>
      </section>

      {/* Founder & Company Introduction Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 relative">
            <div className="relative h-[520px] rounded-2xl overflow-hidden shadow-elevated border border-borderCream">
              <Image
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
                alt="New Leaf Interiors studio architecture"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-4 sm:right-6 bg-cream p-6 rounded-2xl border border-borderCream shadow-elevated max-w-xs">
              <p className="text-xs uppercase tracking-widest text-mutedTaupe font-medium">
                Founder & Principal
              </p>
              <p className="font-serif text-2xl font-semibold text-charcoal mt-1">
                {BUSINESS_INFO.founder}
              </p>
              <p className="text-xs text-mutedTaupe mt-1">
                New Leaf Interiors &bull; Kochi, Kerala
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs uppercase tracking-[0.2em] text-terracotta font-medium">
              Company Introduction
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal tracking-tight leading-[1.2]">
              Honest materials, intentional layouts, and meticulous execution.
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-mutedTaupe leading-relaxed font-light">
              <p>
                Founded by <strong>{BUSINESS_INFO.founder}</strong>, New Leaf Interiors is an
                established interior design business headquartered at Augustus Cyril Line,
                Nazareth, Kochi.
              </p>
              <p>
                We believe exceptional interior design is not about superficial ornamentation or
                fleeting social media trends. It is the art of solving everyday living
                challenges—optimizing natural airflow, creating ergonomic storage, selecting
                materials that endure Kerala’s humid climate, and illuminating spaces with calm,
                warm light.
              </p>
              <p>
                From compact modern apartments in Kakkanad to expansive family villas in
                Panampilly Nagar, our approach remains anchored in personal attention and honest
                dialogue with each homeowner.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-20 bg-cream/40 border-y border-borderCream mb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            badge="Purpose & Direction"
            title="Our Vision and Mission"
            subtitle="Guiding every sketch, joinery detail, and site installation."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 max-w-5xl mx-auto">
            {/* Vision */}
            <div className="bg-warmIvory p-8 sm:p-10 rounded-2xl border border-borderCream shadow-subtle">
              <div className="w-12 h-12 rounded-xl bg-terracotta/10 text-terracotta flex items-center justify-center mb-6">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-2xl font-medium text-charcoal mb-4">
                Our Vision
              </h3>
              <p className="text-sm text-mutedTaupe leading-relaxed font-light">
                To be Kerala’s most trusted interior studio, recognized for timeless design
                elegance, climate-responsive construction, and uncompromising integrity in every
                home we touch.
              </p>
            </div>

            {/* Mission */}
            <div className="bg-warmIvory p-8 sm:p-10 rounded-2xl border border-borderCream shadow-subtle">
              <div className="w-12 h-12 rounded-xl bg-terracotta/10 text-terracotta flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-2xl font-medium text-charcoal mb-4">
                Our Mission
              </h3>
              <p className="text-sm text-mutedTaupe leading-relaxed font-light">
                To design and deliver serene, high-functioning interiors on time and within
                transparent budgets, using premium marine-grade materials and artisan
                craftsmanship that enrich daily family life.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Design Philosophy */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <SectionHeading
          badge="Design Principles"
          title="The New Leaf Interior Philosophy"
          subtitle="How we create spaces that feel comfortable today and remain graceful decades later."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          <div className="bg-white p-8 rounded-2xl border border-borderCream shadow-subtle">
            <span className="font-serif text-3xl font-light text-terracotta">01</span>
            <h3 className="font-serif text-xl font-medium text-charcoal mt-3 mb-2">
              Life-Centered Utility
            </h3>
            <p className="text-sm text-mutedTaupe leading-relaxed font-light">
              We design around real habits—how your family cooks, reads, rests, and gathers.
              Storage is placed exactly where you reach, and walkways remain unobstructed.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-borderCream shadow-subtle">
            <span className="font-serif text-3xl font-light text-terracotta">02</span>
            <h3 className="font-serif text-xl font-medium text-charcoal mt-3 mb-2">
              Material Honesty
            </h3>
            <p className="text-sm text-mutedTaupe leading-relaxed font-light">
              We specify genuine BWP 710 marine-grade plywood, certified hardware from Hafele and
              Blum, and natural stone quartz countertops that withstand tropical humidity without
              warping.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-borderCream shadow-subtle">
            <span className="font-serif text-3xl font-light text-terracotta">03</span>
            <h3 className="font-serif text-xl font-medium text-charcoal mt-3 mb-2">
              Atmospheric Warmth
            </h3>
            <p className="text-sm text-mutedTaupe leading-relaxed font-light">
              We balance indirect cove lighting, dimmable circuits, tactile linen textures, and
              rich teak grains to foster a sense of tranquil retreat in every room.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose New Leaf Interiors */}
      <section className="py-20 bg-charcoal text-cream mb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            badge="The New Leaf Advantage"
            title="Why Homeowners Choose New Leaf Interiors"
            subtitle="Clear commitments backed by on-site supervision and transparent practices."
            light
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {[
              {
                title: 'Founder-Led Supervision',
                desc: 'Direct oversight by Manu Augustine at all key milestones—ensuring design integrity matches 3D renders.',
              },
              {
                title: 'BWP 710 Marine Ply',
                desc: '100% boiling-water-proof plywood carcases for lifetime resistance against moisture and termites.',
              },
              {
                title: 'Zero Hidden Costs',
                desc: 'Detailed itemized bill of quantities (BOQ) with fixed pricing before work commences.',
              },
              {
                title: 'Punctual Delivery',
                desc: 'Structured scheduling and digital progress logs with strict adherence to agreed handover dates.',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-white/5 p-6 rounded-2xl border border-white/10 hover:border-terracotta/40 transition-all"
              >
                <CheckCircle2 className="w-6 h-6 text-terracotta mb-4" />
                <h3 className="font-serif text-lg font-medium text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-cream/70 leading-relaxed font-light">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Consultation CTA */}
      <ConsultationCta />
    </div>
  );
}

