import React from 'react';
import { SectionHeading } from '../shared/SectionHeading';

export const DesignApproach: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: 'Lifestyle Discovery',
      description:
        'We begin with an in-depth conversation at your site or our studio. We understand your daily habits, storage priorities, cooking traditions, and preferred aesthetic tones.',
    },
    {
      number: '02',
      title: 'Architectural Space Planning',
      description:
        'Detailed 2D space allocation and 3D realistic visualizations. Every electrical switch, ceiling cove, cabinet clearance, and walkway dimension is calibrated.',
    },
    {
      number: '03',
      title: 'Curated Material Curation',
      description:
        'Physical samples of BWP 710 marine ply, high-pressure laminates, quartz slabs, fluted panels, and linen fabrics are reviewed and approved together.',
    },
    {
      number: '04',
      title: 'Precision Site Execution',
      description:
        'Factory-calibrated carpentry combined with meticulous on-site craftsmanship under dedicated site supervision. We maintain strict weekly progress logs.',
    },
    {
      number: '05',
      title: 'Styling & Handover',
      description:
        'Deep chemical cleaning, hardware fine-tuning, architectural lighting alignment, and final celebratory handover of your ready-to-live home.',
    },
  ];

  return (
    <section className="py-24 bg-darkBrown text-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Structured Process"
          title="How We Bring Your Vision to Reality"
          subtitle="A transparent, milestone-driven roadmap designed to eliminate stress and guarantee quality."
          light
        />

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mt-16">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-charcoal/80 p-6 rounded-2xl border border-white/10 hover:border-terracotta/60 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="font-serif text-3xl font-light text-terracotta">
                  {step.number}
                </span>
                <h3 className="font-serif text-xl font-medium text-white mt-4 mb-3">
                  {step.title}
                </h3>
                <p className="text-xs text-cream/70 leading-relaxed font-light">
                  {step.description}
                </p>
              </div>
              <div className="w-8 h-[2px] bg-terracotta/40 mt-6" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

