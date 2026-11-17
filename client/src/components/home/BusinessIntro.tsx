import React from 'react';
import { Compass, Sparkles, ShieldCheck, Home } from 'lucide-react';
import { SectionHeading } from '../shared/SectionHeading';

export const BusinessIntro: React.FC = () => {
  const pillars = [
    {
      icon: Compass,
      title: 'Contextual Space Planning',
      description:
        'Every floorplan is analyzed for natural airflow, daylight paths, and lifestyle habits unique to Kerala homes.',
    },
    {
      icon: ShieldCheck,
      title: 'Climate-Durable Materials',
      description:
        'We exclusively employ BWP 710 marine-grade plywood and high-tensile hardware engineered to resist humidity and monsoon wear.',
    },
    {
      icon: Sparkles,
      title: 'Tailored Aesthetic Harmony',
      description:
        'Balancing warm earthy neutrals, teakwood grain, and clean contemporary silhouettes for timeless visual poise.',
    },
    {
      icon: Home,
      title: 'Transparent Turnkey Delivery',
      description:
        'Clear milestone tracking, fixed bill of quantities, and direct founder supervision from concept to key handover.',
    },
  ];

  return (
    <section className="py-20 bg-cream/40 border-y border-borderCream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Philosophy & Practice"
          title="Rooted in Kochi, Designed for Refined Living."
          subtitle="New Leaf Interiors brings deliberate thought, architectural sensibility, and authentic craftsmanship to residential and commercial environments."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="bg-warmIvory p-8 rounded-2xl border border-borderCream hover:border-terracotta/40 transition-all shadow-subtle hover:shadow-elevated group"
              >
                <div className="w-12 h-12 rounded-xl bg-terracotta/10 text-terracotta flex items-center justify-center mb-6 group-hover:bg-terracotta group-hover:text-white transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-medium text-charcoal mb-3">
                  {pillar.title}
                </h3>
                <p className="text-sm text-mutedTaupe leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

