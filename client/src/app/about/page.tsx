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
import { getServerSettings } from '@/lib/serverSettings';

export const metadata: Metadata = {
  title: 'About Us | Manu Augustine & New Leaf Interiors',
  description:
    'Learn about New Leaf Interiors, founded by Manu Augustine in Kochi, Kerala. Our interior design philosophy, sustainable craftsmanship, and client-centric approach.',
};

export const revalidate = 60;

export default async function AboutPage() {
  const settings = await getServerSettings();

  const founderName = settings?.founderName || 'Manu Augustine';
  const businessName = settings?.businessName || 'New Leaf Interiors';
  const city = settings?.address?.city || 'Kochi';
  const state = settings?.address?.state || 'Kerala';
  const street = settings?.address?.street || settings?.address?.line1 || '14/1284, Augustus Cyril Line';
  const area = settings?.address?.area || 'Nazareth';

  return (
    <div className="pt-28 pb-16 bg-warmIvory">
      {/* Hero Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 text-center">
        <span className="text-xs uppercase tracking-[0.25em] text-terracotta font-medium px-3.5 py-1.5 rounded-full bg-cream border border-borderCream inline-block mb-4">
          Our Story & Values
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-charcoal tracking-tight max-w-4xl mx-auto leading-[1.15]">
          Shaping peaceful, functional homes across {state}.
        </h1>
        <p className="text-base sm:text-lg text-mutedTaupe max-w-2xl mx-auto mt-6 leading-relaxed font-light">
          Rooted in {city}, {businessName} is an interior practice focused on
          clarity, craftsmanship, and spaces that stand the test of time.
        </p>
      </section>

      {/* Founder & Company Introduction Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 relative">
            <div className="relative h-[520px] rounded-2xl overflow-hidden shadow-elevated border border-borderCream">
              <Image
                src="/images/about_2.jpeg"
                alt={`${businessName} studio architecture`}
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
                {founderName}
              </p>
              <p className="text-xs text-mutedTaupe mt-1">
                {businessName} &bull; {city}, {state}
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
                Founded by <strong>{founderName}</strong>, {businessName} is an
                established interior design business headquartered at {street}, {area}, {city}.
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
            badge="Ethos"
            title="Our Vision & Philosophy"
            subtitle="The fundamental architectural principles behind every residential project we deliver."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            <div className="bg-white p-8 rounded-2xl border border-borderCream shadow-subtle space-y-4">
              <div className="w-12 h-12 rounded-xl bg-cream flex items-center justify-center text-terracotta">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-charcoal">
                Contextual Ergonomics
              </h3>
              <p className="text-sm text-mutedTaupe leading-relaxed font-light">
                Every layout is tailored to the physical dimensions of the space and the specific daily
                routines of the residents, creating natural circulation and effortless utility.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-borderCream shadow-subtle space-y-4">
              <div className="w-12 h-12 rounded-xl bg-cream flex items-center justify-center text-terracotta">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-charcoal">
                Uncompromising Materials
              </h3>
              <p className="text-sm text-mutedTaupe leading-relaxed font-light">
                We strictly deploy 100% Boiling Water Proof (BWP 710) marine-grade plywood and
                certified hardware from global leaders like Blum and Hafele, resisting humidity and pests.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-borderCream shadow-subtle space-y-4">
              <div className="w-12 h-12 rounded-xl bg-cream flex items-center justify-center text-terracotta">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-charcoal">
                Warm Restraint
              </h3>
              <p className="text-sm text-mutedTaupe leading-relaxed font-light">
                Aesthetics that age gracefully. We favor tactile textures, muted earthy tones, fluted
                timber accents, and concealed ambient lighting over transient design fads.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quality Guarantees & Milestones */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="text-xs uppercase tracking-[0.2em] text-terracotta font-medium">
              Execution Standards
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal tracking-tight leading-[1.2]">
              Clear expectations from first sketch to final handover.
            </h2>
            <p className="text-sm sm:text-base text-mutedTaupe leading-relaxed font-light">
              We eliminate the stress commonly associated with home interiors by providing
              transparent stage-wise budgets, weekly photographic progress updates, and a dedicated
              site supervisor.
            </p>
            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 bg-charcoal hover:bg-darkBrown text-white text-xs uppercase tracking-widest font-semibold rounded-full shadow-subtle hover:shadow-elevated transition-all group"
              >
                <span>Schedule a Studio Visit</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: 'No Hidden Subcontractors',
                desc: 'Our in-house carpentry team executes all precision cabinetry.',
              },
              {
                title: 'Fixed Transparent Quotations',
                desc: 'Detailed itemized pricing with no mid-project price escalations.',
              },
              {
                title: 'Factory-Pressed Finishing',
                desc: 'Machine edge-banded shutters with seamless moisture barrier seals.',
              },
              {
                title: 'Milestone Quality Audits',
                desc: 'Owner-led inspections before applying primers, laminates, and acrylics.',
              },
            ].map((box, i) => (
              <div
                key={i}
                className="p-6 bg-white rounded-2xl border border-borderCream shadow-subtle space-y-2"
              >
                <div className="flex items-center gap-2 text-terracotta">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <h4 className="font-serif text-base font-medium text-charcoal">
                    {box.title}
                  </h4>
                </div>
                <p className="text-xs text-mutedTaupe leading-relaxed font-light pl-6">
                  {box.desc}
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
